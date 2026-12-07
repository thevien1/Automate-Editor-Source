import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
export function packRuntimeZip(source: string, zip: string): string {
  const quote = (s: string) => "'" + s.replace(/'/g, "''") + "'";
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
    `Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::CreateFromDirectory(${quote(source)}, ${quote(zip)}, [IO.Compression.CompressionLevel]::Optimal, $false)`], {windowsHide:true, stdio:'pipe'});
  const originalFs: typeof fs = require('original-fs');
  return crypto.createHash('sha256').update(originalFs.readFileSync(zip)).digest('hex');
}
export function runtimeLoaderCSharp(hash: string): string {
  if (!/^[a-f0-9]{64}$/.test(hash)) throw Error('Invalid runtime hash');
  return `
        static string ExtractRuntime() {
            string root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "sv-browser-automate-runtime", "engines");
            Directory.CreateDirectory(root);
            string target = Path.Combine(root, "${hash}");
            using (var mutex = new System.Threading.Mutex(false, "Local\\\\SVBRuntime_${hash}")) {
                try { mutex.WaitOne(); } catch (System.Threading.AbandonedMutexException) {}
                try {
                    if (!File.Exists(Path.Combine(target, "complete"))) {
                        string staging = Path.Combine(root, "extract-" + Guid.NewGuid().ToString("N"));
                        string zip = staging + ".zip";
                        try {
                            using (Stream input = Assembly.GetExecutingAssembly().GetManifestResourceStream("EmbeddedRuntime.zip")) {
                                if (input == null) throw new Exception("Runtime resource is missing.");
                                using (var output = File.Create(zip)) input.CopyTo(output);
                            }
                            System.IO.Compression.ZipFile.ExtractToDirectory(zip, staging);
                            if (!File.Exists(Path.Combine(staging, "SV Browser Automate Editor.exe")) || !File.Exists(Path.Combine(staging, "resources", "app.asar"))) throw new Exception("Runtime archive is incomplete.");
                            File.WriteAllText(Path.Combine(staging, "complete"), "${hash}");
                            if (!Directory.Exists(target)) Directory.Move(staging, target);
                            else throw new Exception("Runtime cache is incomplete. Remove this engine cache and retry: " + target);
                        } finally {
                            if (File.Exists(zip)) File.Delete(zip);
                            if (Directory.Exists(staging)) Directory.Delete(staging, true);
                        }
                    }
                } finally { mutex.ReleaseMutex(); }
            }
            return Path.Combine(target, "SV Browser Automate Editor.exe");
        }
`;
}
