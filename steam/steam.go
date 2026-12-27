// Package steam finds CS2 on this PC, reads the settings the game saved, and writes
// generated files next to a backup. It only ever touches the files named in this source.
package steam

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
)

const steam64Base = 76561197960265728

var (
	accountID = regexp.MustCompile(`^[1-9]\d{0,9}$`)
	pair      = regexp.MustCompile(`"([^"]*)"\s+"((?:\\.|[^"\\])*)"`)
	section   = regexp.MustCompile(`^\s*"(\d{17})"\s*$`)
	// Files the app may write, all inside game/csgo/cfg.
	cfgFiles = map[string]bool{"autoexec.cfg": true, "practice.cfg": true, "practice_bhop.cfg": true, "practice_surf.cfg": true, "practice_kz.cfg": true}
)

type Account struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Modified int64  `json:"modified"`
}

type Found struct {
	Steam    string    `json:"steam"`
	CfgDir   string    `json:"cfgDir"`
	Accounts []Account `json:"accounts"`
	Running  bool      `json:"running"`
	Backup   string    `json:"backup"`
}

type GameFiles struct {
	Machine     string `json:"machine"`
	User        string `json:"user"`
	Keys        string `json:"keys"`
	Video       string `json:"video"`
	DefaultKeys string `json:"defaultKeys"`
	Autoexec    string `json:"autoexec"`
	Applied     string `json:"applied"` // profile last applied from the app
	Pending     bool   `json:"pending"` // applied, but CS2 has not saved its settings since
}

type Steam struct {
	Root    string // Steam folder
	Backups string // where backups are kept
	Running func() bool
}

func (s Steam) userCfg(id string) string {
	return filepath.Join(s.Root, "userdata", id, "730", "local", "cfg")
}

func (s Steam) applied(id string) string {
	return filepath.Join(filepath.Dir(s.Backups), "applied-"+id+".cs2profile")
}

// cfgDir looks for CS2 in every Steam library.
func (s Steam) cfgDir() string {
	roots := []string{s.Root}
	if b, err := os.ReadFile(filepath.Join(s.Root, "steamapps", "libraryfolders.vdf")); err == nil {
		for _, m := range pair.FindAllStringSubmatch(string(b), -1) {
			if m[1] == "path" {
				roots = append(roots, strings.ReplaceAll(m[2], `\\`, `\`))
			}
		}
	}
	for _, r := range roots {
		dir := filepath.Join(r, "steamapps", "common", "Counter-Strike Global Offensive", "game", "csgo", "cfg")
		if st, err := os.Stat(dir); err == nil && st.IsDir() {
			return dir
		}
	}
	return ""
}

func (s Steam) names() map[string]string {
	out := map[string]string{}
	b, err := os.ReadFile(filepath.Join(s.Root, "config", "loginusers.vdf"))
	if err != nil {
		return out
	}
	id := ""
	for _, line := range strings.Split(string(b), "\n") {
		if m := section.FindStringSubmatch(strings.TrimRight(line, "\r")); m != nil {
			if n, err := strconv.ParseInt(m[1], 10, 64); err == nil {
				id = strconv.FormatInt(n-steam64Base, 10)
			}
		} else if m := pair.FindStringSubmatch(line); m != nil && m[1] == "PersonaName" && id != "" {
			out[id] = m[2]
		}
	}
	return out
}

// Find lists the accounts that have CS2 settings, most recently used first.
func (s Steam) Find() Found {
	f := Found{Steam: s.Root, Accounts: []Account{}, Running: s.Running(), Backup: s.lastBackup()}
	if s.Root == "" {
		return f
	}
	f.CfgDir = s.cfgDir()
	names := s.names()
	entries, _ := os.ReadDir(filepath.Join(s.Root, "userdata"))
	for _, e := range entries {
		if !e.IsDir() || !accountID.MatchString(e.Name()) {
			continue
		}
		st, err := os.Stat(filepath.Join(s.userCfg(e.Name()), "cs2_user_convars_0_slot0.vcfg"))
		if err != nil {
			continue
		}
		name := names[e.Name()]
		if name == "" {
			name = e.Name()
		}
		f.Accounts = append(f.Accounts, Account{ID: e.Name(), Name: name, Modified: st.ModTime().Unix()})
	}
	sort.Slice(f.Accounts, func(i, j int) bool { return f.Accounts[i].Modified > f.Accounts[j].Modified })
	return f
}

func read(path string) (string, error) {
	st, err := os.Stat(path)
	if errors.Is(err, os.ErrNotExist) {
		return "", nil
	}
	if err != nil {
		return "", err
	}
	if st.Size() > 4<<20 {
		return "", fmt.Errorf("%s: file too large", filepath.Base(path))
	}
	b, err := os.ReadFile(path)
	return string(b), err
}

// Read returns the text of every file a profile is built from. Missing files are empty.
func (s Steam) Read(id string) (GameFiles, error) {
	var g GameFiles
	if !accountID.MatchString(id) {
		return g, errors.New("unknown account")
	}
	user, cfg := s.userCfg(id), s.cfgDir()
	list := []struct {
		to   *string
		path string
	}{
		{&g.Machine, filepath.Join(user, "cs2_machine_convars.vcfg")},
		{&g.User, filepath.Join(user, "cs2_user_convars_0_slot0.vcfg")},
		{&g.Keys, filepath.Join(user, "cs2_user_keys_0_slot0.vcfg")},
		{&g.Video, filepath.Join(user, "cs2_video.txt")},
	}
	for _, f := range list {
		text, err := read(f.path)
		if err != nil {
			return g, err
		}
		*f.to = text
	}
	if cfg != "" {
		g.DefaultKeys, _ = read(filepath.Join(cfg, "user_keys_default.vcfg"))
		g.Autoexec, _ = read(filepath.Join(cfg, "autoexec.cfg"))
	}
	if g.Applied, _ = read(s.applied(id)); g.Applied != "" {
		a, err1 := os.Stat(s.applied(id))
		b, err2 := os.Stat(filepath.Join(user, "cs2_user_convars_0_slot0.vcfg"))
		g.Pending = err1 == nil && err2 == nil && a.ModTime().After(b.ModTime())
	}
	return g, nil
}

type entry struct {
	Path  string `json:"path"`
	Saved string `json:"saved"` // empty: the file did not exist
}

func (s Steam) allowed(path string) bool {
	dir, name := filepath.Split(path)
	dir = filepath.Clean(dir)
	if cfgFiles[name] {
		return dir == s.cfgDir()
	}
	id := filepath.Base(filepath.Dir(filepath.Dir(filepath.Dir(dir))))
	return name == "cs2_video.txt" && accountID.MatchString(id) && dir == s.userCfg(id)
}

// Apply backs up then replaces the given .cfg files and, if video is not empty, the
// account's cs2_video.txt. The profile is remembered so the app can show it again. If one write fails, everything already written is put back.
func (s Steam) Apply(id string, cfgs map[string]string, video, profile string) (string, error) {
	if s.Running() {
		return "", errors.New("game-running")
	}
	dir := s.cfgDir()
	if dir == "" {
		return "", errors.New("game-not-found")
	}
	files := map[string]string{}
	for name, text := range cfgs {
		files[filepath.Join(dir, name)] = text
	}
	if video != "" {
		if !accountID.MatchString(id) {
			return "", errors.New("unknown account")
		}
		files[filepath.Join(s.userCfg(id), "cs2_video.txt")] = video
	}
	for path := range files {
		if !s.allowed(path) {
			return "", fmt.Errorf("refused: %s", filepath.Base(path))
		}
	}
	backup := filepath.Join(s.Backups, time.Now().Format("20060102-150405.000"))
	if err := os.MkdirAll(backup, 0o755); err != nil {
		return "", err
	}
	var list []entry
	for path := range files {
		e := entry{Path: path}
		old, err := os.ReadFile(path)
		if err == nil {
			e.Saved = fmt.Sprintf("%d-%s", len(list), filepath.Base(path))
			err = os.WriteFile(filepath.Join(backup, e.Saved), old, 0o644)
		} else if errors.Is(err, os.ErrNotExist) {
			err = nil
		}
		if err != nil {
			return "", err
		}
		list = append(list, e)
	}
	b, _ := json.MarshalIndent(list, "", "  ")
	if err := os.WriteFile(filepath.Join(backup, "backup.json"), b, 0o644); err != nil {
		return "", err
	}
	for path, text := range files {
		if err := write(path, []byte(text)); err != nil {
			return "", errors.Join(err, s.restore(backup))
		}
	}
	if accountID.MatchString(id) && profile != "" {
		return backup, write(s.applied(id), []byte(profile))
	}
	return backup, nil
}

func write(path string, data []byte) error {
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return err
	}
	if err := os.Rename(tmp, path); err != nil {
		os.Remove(tmp)
		return err
	}
	return nil
}

func (s Steam) lastBackup() string {
	dirs, _ := os.ReadDir(s.Backups)
	for i := len(dirs) - 1; i >= 0; i-- {
		if _, err := os.Stat(filepath.Join(s.Backups, dirs[i].Name(), "backup.json")); err == nil {
			return dirs[i].Name()
		}
	}
	return ""
}

// Restore puts back the files saved by the last Apply. Calling it again goes one step further back.
func (s Steam) Restore(id string) error {
	if s.Running() {
		return errors.New("game-running")
	}
	name := s.lastBackup()
	if name == "" {
		return errors.New("no-backup")
	}
	dir := filepath.Join(s.Backups, name)
	if err := s.restore(dir); err != nil {
		return err
	}
	if accountID.MatchString(id) {
		os.Remove(s.applied(id)) // no longer what the game folder holds
	}
	return os.Rename(filepath.Join(dir, "backup.json"), filepath.Join(dir, "restored.json"))
}

func (s Steam) restore(dir string) error {
	b, err := os.ReadFile(filepath.Join(dir, "backup.json"))
	if err != nil {
		return err
	}
	var list []entry
	if err := json.Unmarshal(b, &list); err != nil {
		return err
	}
	for _, e := range list {
		if !s.allowed(e.Path) || e.Saved != filepath.Base(e.Saved) && e.Saved != "" {
			return errors.New("invalid backup")
		}
	}
	for _, e := range list {
		if e.Saved == "" {
			if err := os.Remove(e.Path); err != nil && !errors.Is(err, os.ErrNotExist) {
				return err
			}
			continue
		}
		old, err := os.ReadFile(filepath.Join(dir, e.Saved))
		if err != nil {
			return err
		}
		if err := write(e.Path, old); err != nil {
			return err
		}
	}
	return nil
}
