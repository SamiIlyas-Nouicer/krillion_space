<#
.SYNOPSIS
    APOGEE static HTTP server for local development.
.DESCRIPTION
    PowerShell 5.1 HTTP server using System.Net.HttpListener on http://localhost:8765/.
    Serves static assets from $PSScriptRoot with Cache-Control: no-cache and clean Ctrl+C shutdown.
#>

$ErrorActionPreference = 'Stop'

$Prefix = 'http://localhost:8765/'
$RootDir = [System.IO.Path]::GetFullPath($PSScriptRoot)

$MimeTypes = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.svg'  = 'image/svg+xml'
    '.json' = 'application/json; charset=utf-8'
    '.png'  = 'image/png'
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)

try {
    $Listener.Start()
} catch {
    Write-Error "Failed to start HttpListener on $Prefix. Error: $($_.Exception.Message)"
    exit 1
}

Write-Host "APOGEE server listening at $Prefix"

# Allow Ctrl+C to interrupt cleanly when an interactive console handle exists
$HasConsoleCancel = $false
$CancelHandler = [ConsoleCancelEventHandler]{
    param($sender, $e)
    $e.Cancel = $true
    if ($Listener -and $Listener.IsListening) {
        try { $Listener.Stop() } catch {}
    }
}
try {
    [Console]::TreatControlCAsInput = $false
    [Console]::add_CancelKeyPress($CancelHandler)
    $HasConsoleCancel = $true
} catch {
    $HasConsoleCancel = $false
}

try {
    while ($Listener.IsListening) {
        $ContextTask = $Listener.GetContextAsync()

        # Poll wait handle briefly so PowerShell processes Ctrl+C interrupts cleanly
        while (-not $ContextTask.AsyncWaitHandle.WaitOne(200)) {
            if (-not $Listener.IsListening) { break }
        }

        if (-not $Listener.IsListening) { break }

        $Context = $null
        try {
            $Context = $ContextTask.GetAwaiter().GetResult()
        } catch {
            if (-not $Listener.IsListening) { break }
            continue
        }

        $Request = $Context.Request
        $Response = $Context.Response

        try {
            $LocalPath = $Request.Url.LocalPath
            if ([string]::IsNullOrWhiteSpace($LocalPath) -or $LocalPath -eq '/') {
                $RelativePath = 'index.html'
            } else {
                $RelativePath = $LocalPath.TrimStart('/') -replace '/', [System.IO.Path]::DirectorySeparatorChar
            }

            $CandidatePath = [System.IO.Path]::GetFullPath((Join-Path $RootDir $RelativePath))

            # Guard against directory traversal outside $RootDir
            $RootWithSep = $RootDir.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
            $IsInsideRoot = $CandidatePath.StartsWith($RootWithSep, [System.StringComparison]::OrdinalIgnoreCase)

            if (-not $IsInsideRoot) {
                $Response.StatusCode = 403
                $Bytes = [System.Text.Encoding]::UTF8.GetBytes('403 Forbidden')
                $Response.ContentType = 'text/plain; charset=utf-8'
                $Response.Headers['Cache-Control'] = 'no-cache'
                $Response.ContentLength64 = $Bytes.Length
                $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
                continue
            }

            if (Test-Path -LiteralPath $CandidatePath -PathType Container) {
                $CandidatePath = Join-Path $CandidatePath 'index.html'
            }

            if (-not (Test-Path -LiteralPath $CandidatePath -PathType Leaf)) {
                $Response.StatusCode = 404
                $Bytes = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
                $Response.ContentType = 'text/plain; charset=utf-8'
                $Response.Headers['Cache-Control'] = 'no-cache'
                $Response.ContentLength64 = $Bytes.Length
                $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
                continue
            }

            $Extension = [System.IO.Path]::GetExtension($CandidatePath).ToLowerInvariant()
            $ContentType = if ($MimeTypes.ContainsKey($Extension)) {
                $MimeTypes[$Extension]
            } else {
                'application/octet-stream'
            }

            $FileBytes = [System.IO.File]::ReadAllBytes($CandidatePath)
            $Response.StatusCode = 200
            $Response.ContentType = $ContentType
            $Response.Headers['Cache-Control'] = 'no-cache'
            $Response.ContentLength64 = $FileBytes.Length
            $Response.OutputStream.Write($FileBytes, 0, $FileBytes.Length)
        } catch {
            try {
                $Response.StatusCode = 500
            } catch {}
        } finally {
            try {
                $Response.OutputStream.Close()
            } catch {}
        }
    }
} finally {
    if ($HasConsoleCancel) {
        try { [Console]::remove_CancelKeyPress($CancelHandler) } catch {}
    }
    if ($Listener.IsListening) {
        $Listener.Stop()
    }
    $Listener.Close()
    Write-Host "`nAPOGEE server stopped."
}
