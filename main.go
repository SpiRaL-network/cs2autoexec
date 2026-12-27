//go:build windows

// CS2 Config: edit, keep and restore a CS2 setup. Offline, no telemetry.
package main

import (
	"context"
	"embed"
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"

	"github.com/SpiRaL-network/cs2autoexec/steam"
	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/windows"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

//go:embed ui
var assets embed.FS

var unsafeName = regexp.MustCompile(`[^\p{L}\p{N} ._-]+`)

type App struct {
	ctx   context.Context
	steam steam.Steam
}

func (a *App) Find() steam.Found                            { return a.steam.Find() }
func (a *App) Read(account string) (steam.GameFiles, error) { return a.steam.Read(account) }
func (a *App) Restore(account string) error                 { return a.steam.Restore(account) }
func (a *App) Apply(account string, cfgs map[string]string, video, profile string) (string, error) {
	return a.steam.Apply(account, cfgs, video, profile)
}

var profileFilter = []runtime.FileFilter{{DisplayName: "CS2 profile (*.cs2profile)", Pattern: "*.cs2profile"}}

func (a *App) OpenProfile() (string, error) {
	path, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{Filters: profileFilter})
	if err != nil || path == "" {
		return "", err
	}
	if st, err := os.Stat(path); err != nil {
		return "", err
	} else if st.Size() > 30<<20 {
		return "", errors.New("not-a-profile")
	}
	b, err := os.ReadFile(path)
	return string(b), err
}

func (a *App) SaveProfile(name, text string) (string, error) {
	path, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{DefaultFilename: unsafeName.ReplaceAllString(name, "") + ".cs2profile", Filters: profileFilter})
	if err != nil || path == "" {
		return "", err
	}
	return path, os.WriteFile(path, []byte(text), 0o644)
}

// ExportFiles writes the .cfg files to a folder, for another PC or a server.
func (a *App) ExportFiles(name string, cfgs map[string]string) (string, error) {
	dir, err := runtime.OpenDirectoryDialog(a.ctx, runtime.OpenDialogOptions{CanCreateDirectories: true})
	if err != nil || dir == "" {
		return "", err
	}
	dir = filepath.Join(dir, "CS2 "+unsafeName.ReplaceAllString(name, ""))
	if err := os.Mkdir(dir, 0o755); err != nil {
		return "", err // never merge into an existing folder
	}
	for file, text := range cfgs {
		if err := os.WriteFile(filepath.Join(dir, filepath.Base(file)), []byte(text), 0o644); err != nil {
			return "", err
		}
	}
	return dir, nil
}

func main() {
	data, _ := os.UserConfigDir()
	app := &App{steam: steam.Steam{Root: steam.Root(), Backups: filepath.Join(data, "CS2 Config", "backups"), Running: steam.GameRunning}}
	// Used by the automated test, which works on a fake Steam folder.
	if test := os.Getenv("CS2CONFIG_TEST"); test != "" {
		app.steam = steam.Steam{Root: filepath.Join(test, "steam"), Backups: filepath.Join(test, "backups"), Running: func() bool { return false }}
	}
	ui, _ := fs.Sub(assets, "ui")
	err := wails.Run(&options.App{
		Title: "CS2 Config", Width: 1080, Height: 820, MinWidth: 860, MinHeight: 600,
		BackgroundColour: options.NewRGB(16, 17, 19),
		AssetServer:      &assetserver.Options{Assets: ui},
		OnStartup:        func(ctx context.Context) { app.ctx = ctx },
		Bind:             []interface{}{app},
		Windows:          &windows.Options{Theme: windows.Dark, WebviewUserDataPath: filepath.Join(data, "CS2 Config", "webview")},
	})
	if err != nil {
		os.Exit(1)
	}
}
