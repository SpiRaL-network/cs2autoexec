package steam

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

func setup(t *testing.T) (Steam, string, string) {
	root := t.TempDir()
	lib := t.TempDir()
	s := Steam{Root: root, Backups: filepath.Join(t.TempDir(), "backups"), Running: func() bool { return false }}
	cfg := filepath.Join(lib, "steamapps", "common", "Counter-Strike Global Offensive", "game", "csgo", "cfg")
	put := func(path, text string) {
		os.MkdirAll(filepath.Dir(path), 0o755)
		if err := os.WriteFile(path, []byte(text), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	esc := ""
	for _, c := range lib {
		if c == '\\' {
			esc += `\`
		}
		esc += string(c)
	}
	put(filepath.Join(root, "steamapps", "libraryfolders.vdf"), "\"libraryfolders\"\n{\n\"1\"\n{\n\"path\"\t\t\""+esc+"\"\n}\n}")
	put(filepath.Join(root, "config", "loginusers.vdf"), "\"users\"\n{\n\t\"76561197960265828\"\n\t{\n\t\t\"PersonaName\"\t\t\"Player\"\n\t}\n}")
	put(filepath.Join(s.userCfg("100"), "cs2_user_convars_0_slot0.vcfg"), "convars")
	put(filepath.Join(s.userCfg("100"), "cs2_video.txt"), "old video")
	os.MkdirAll(filepath.Join(root, "userdata", "0"), 0o755)
	put(filepath.Join(cfg, "autoexec.cfg"), "old autoexec")
	return s, cfg, s.userCfg("100")
}
func text(t *testing.T, path string) string {
	b, err := os.ReadFile(path)
	if err != nil {
		return ""
	}
	return string(b)
}

func TestFindAndRead(t *testing.T) {
	s, cfg, _ := setup(t)
	f := s.Find()
	if f.CfgDir != cfg || len(f.Accounts) != 1 || f.Accounts[0].Name != "Player" || f.Accounts[0].ID != "100" {
		t.Fatalf("%+v", f)
	}
	g, err := s.Read("100")
	if err != nil || g.User != "convars" || g.Autoexec != "old autoexec" || g.Machine != "" {
		t.Fatalf("%+v %v", g, err)
	}
	if _, err := s.Read("../100"); err == nil {
		t.Fatal("path accepted as account")
	}
}

func TestApplyAndRestore(t *testing.T) {
	s, cfg, user := setup(t)
	if _, err := s.Apply("100", map[string]string{"autoexec.cfg": "new", "practice.cfg": "p"}, "new video", "profile"); err != nil {
		t.Fatal(err)
	}
	if text(t, filepath.Join(cfg, "autoexec.cfg")) != "new" || text(t, filepath.Join(user, "cs2_video.txt")) != "new video" {
		t.Fatal("not written")
	}
	if g, _ := s.Read("100"); g.Applied != "profile" || !g.Pending {
		t.Fatalf("applied profile not remembered: %+v", g)
	}
	later := time.Now().Add(time.Minute)
	os.Chtimes(filepath.Join(user, "cs2_user_convars_0_slot0.vcfg"), later, later)
	if g, _ := s.Read("100"); g.Pending {
		t.Fatal("still pending after the game saved")
	}
	if _, err := s.Apply("100", map[string]string{"autoexec.cfg": "newer"}, "", ""); err != nil {
		t.Fatal(err)
	}
	for _, want := range []string{"new", "old autoexec"} {
		if err := s.Restore("100"); err != nil {
			t.Fatal(err)
		}
		if got := text(t, filepath.Join(cfg, "autoexec.cfg")); got != want {
			t.Fatalf("got %q want %q", got, want)
		}
	}
	if _, err := os.Stat(filepath.Join(cfg, "practice.cfg")); err == nil {
		t.Fatal("new file not removed on restore")
	}
	if text(t, filepath.Join(user, "cs2_video.txt")) != "old video" {
		t.Fatal("video not restored")
	}
	if err := s.Restore("100"); err == nil {
		t.Fatal("nothing left to restore")
	}
}

func TestRefusals(t *testing.T) {
	s, cfg, _ := setup(t)
	for _, name := range []string{"server.cfg", "../autoexec.cfg", `..\autoexec.cfg`} {
		if _, err := s.Apply("100", map[string]string{name: "x"}, "", ""); err == nil {
			t.Fatal("accepted ", name)
		}
	}
	s.Running = func() bool { return true }
	if _, err := s.Apply("100", map[string]string{"autoexec.cfg": "x"}, "", ""); err == nil {
		t.Fatal("wrote while the game runs")
	}
	if text(t, filepath.Join(cfg, "autoexec.cfg")) != "old autoexec" {
		t.Fatal("changed")
	}
}
