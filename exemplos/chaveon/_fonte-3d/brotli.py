# Shim mínimo: usa o brotli do zlib do Node para o fontTools gerar WOFF2.
import subprocess
MODE_GENERIC, MODE_TEXT, MODE_FONT = 0, 1, 2
def _run(code, data):
    return subprocess.run(["node","-e",code], input=data, capture_output=True, check=True).stdout
def compress(data, mode=0, **kw):
    return _run("const z=require('zlib');const c=[];process.stdin.on('data',d=>c.push(d));process.stdin.on('end',()=>process.stdout.write(z.brotliCompressSync(Buffer.concat(c),{params:{[z.constants.BROTLI_PARAM_QUALITY]:11,[z.constants.BROTLI_PARAM_MODE]:%d}})))"%mode, data)
def decompress(data):
    return _run("const z=require('zlib');const c=[];process.stdin.on('data',d=>c.push(d));process.stdin.on('end',()=>process.stdout.write(z.brotliDecompressSync(Buffer.concat(c))))", data)
