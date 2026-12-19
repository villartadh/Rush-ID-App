using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Security.Cryptography;
using System.Windows.Forms;
using System.Diagnostics;

class PilotSetup {
    const string Build = "__BUILD__";
    const string Digest = "__DIGEST__";
    const string Title = "Rush ID Maker 0.14.0 - Engineering pilot";
    const string Exe = "Rush ID Maker.exe";

    [STAThread]
    static int Main(string[] args) {
        bool quiet = args.Length == 1 && args[0] == "/install-only";
        if (!quiet && args.Length != 0) return 2;
        string staging = null;
        try {
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            if (String.IsNullOrEmpty(local)) throw new IOException();
            string root = Path.Combine(local, "RushID-Pilots");
            string target = Path.Combine(root, Build);
            if (!quiet && MessageBox.Show("Install build " + Build + " for this user?\n\n" +
                "Close Rush ID Maker first. Existing builds stay in their own folders. Pilot builds share pilot data. Use synthetic data only.\n\n" +
                target, Title, MessageBoxButtons.OKCancel, MessageBoxIcon.Information,
                MessageBoxDefaultButton.Button2) != DialogResult.OK) return 0;
            Directory.CreateDirectory(root);
            if ((File.GetAttributes(root) & FileAttributes.ReparsePoint) != 0) throw new IOException();
            if (Directory.Exists(target) || File.Exists(target)) {
                if (!quiet) MessageBox.Show("This build folder already exists. Nothing was replaced.\n" + target, Title);
                return 3;
            }
            staging = Path.Combine(root, Guid.NewGuid().ToString("N").Substring(0,16));
            Directory.CreateDirectory(staging);
            using (Stream data = Assembly.GetExecutingAssembly().GetManifestResourceStream("pilot.zip"))
            using (SHA256 hash = SHA256.Create()) {
                if (!String.Equals(BitConverter.ToString(hash.ComputeHash(data)).Replace("-", ""), Digest,
                    StringComparison.OrdinalIgnoreCase)) throw new InvalidDataException();
                data.Position = 0;
                using (ZipArchive zip = new ZipArchive(data, ZipArchiveMode.Read)) {
                    foreach (ZipArchiveEntry entry in zip.Entries) {
                        string name = entry.FullName;
                        if (name.Contains(":") || name.Contains("\\") || Path.IsPathRooted(name))
                            throw new InvalidDataException();
                        foreach (string part in name.Split('/'))
                            if (part == "" || part == "." || part == ".." || part.EndsWith(".") || part.EndsWith(" "))
                                throw new InvalidDataException();
                        string file = Path.GetFullPath(Path.Combine(staging, name));
                        if (!file.StartsWith(staging + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                            throw new InvalidDataException();
                        Directory.CreateDirectory(Path.GetDirectoryName(file));
                        using (Stream input = entry.Open())
                        using (FileStream output = new FileStream(file, FileMode.CreateNew, FileAccess.Write)) {
                            input.CopyTo(output);
                            if (output.Length != entry.Length) throw new InvalidDataException();
                        }
                    }
                }
            }
            if (!File.Exists(Path.Combine(staging, Exe)) || !File.Exists(Path.Combine(staging, "STANDALONE-MANIFEST.json")))
                throw new InvalidDataException();
            Directory.Move(staging, target);
            staging = null;
            if (!quiet) {
                MessageBox.Show("Installed. Open Rush ID Maker.exe in the folder that follows.\n\n" +
                    "To switch back, close the app and open the previous compatible pilot folder under %LOCALAPPDATA%\\RushID-Pilots. This does not restore database backups.\n\n" + target, Title);
                try { Process.Start(new ProcessStartInfo(target) { UseShellExecute = true }); } catch {}
            }
            return 0;
        } catch {
            if (!quiet) MessageBox.Show("Setup could not finish. Check available disk space and download a fresh installer. Existing installations and pilot data were preserved.", Title);
            return 1;
        } finally {
            if (staging != null) try { Directory.Delete(staging, true); } catch {}
        }
    }
}
