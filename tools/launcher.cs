using System;
using System.Diagnostics;
using System.IO;
using System.Text;

/// <summary>
/// Tiny Windows launcher for HTML Learning Studio.
/// It starts the local Node server from this executable's folder. The server
/// opens the default browser; closing this window stops the server.
/// </summary>
internal static class Program
{
    private static string Quote(string value)
    {
        return "\"" + value.Replace("\"", "\\\"") + "\"";
    }

    private static int Main(string[] args)
    {
        string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        string server = Path.Combine(baseDir, "server", "serve.mjs");

        if (!File.Exists(server))
        {
            Console.Error.WriteLine("No se encontró server\\serve.mjs junto a este ejecutable.");
            Console.Error.WriteLine("Coloca el ejecutable en la raíz de HTML_Learning_Studio.");
            Console.Error.WriteLine("Pulsa Enter para salir...");
            Console.ReadLine();
            return 1;
        }

        var arguments = new StringBuilder();
        arguments.Append(Quote("server\\serve.mjs"));
        foreach (string arg in args)
        {
            arguments.Append(' ');
            arguments.Append(Quote(arg));
        }

        var startInfo = new ProcessStartInfo
        {
            FileName = "node",
            Arguments = arguments.ToString(),
            WorkingDirectory = baseDir,
            UseShellExecute = false,
            CreateNoWindow = false
        };

        try
        {
            using (Process serverProcess = Process.Start(startInfo))
            {
                if (serverProcess == null)
                {
                    Console.Error.WriteLine("No se pudo iniciar Node.js.");
                    Console.Error.WriteLine("Pulsa Enter para salir...");
                    Console.ReadLine();
                    return 1;
                }

                serverProcess.WaitForExit();
                return serverProcess.ExitCode;
            }
        }
        catch (Exception error)
        {
            Console.Error.WriteLine();
            Console.Error.WriteLine("No se pudo iniciar HTML Learning Studio.");
            Console.Error.WriteLine("Asegúrate de tener Node.js 20 o superior instalado y disponible en PATH.");
            Console.Error.WriteLine("Detalle: " + error.Message);
            Console.Error.WriteLine();
            Console.Error.WriteLine("Pulsa Enter para salir...");
            Console.ReadLine();
            return 1;
        }
    }
}
