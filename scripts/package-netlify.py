"""Add the production Linux Sharp binaries to the Windows-built Netlify function."""
import base64, hashlib, io, json, tarfile, time, urllib.request, zipfile
from pathlib import Path

lock = json.loads(Path("package-lock.json").read_text(encoding="utf8"))["packages"]
manifest = Path(".netlify/functions/manifest.json")
data = json.loads(manifest.read_text(encoding="utf8"))
fn, = data["functions"]
archive = Path(fn["path"])
assert archive.resolve() == manifest.resolve().parent / "___netlify-server-handler.zip"
with zipfile.ZipFile(archive, "a", compression=zipfile.ZIP_DEFLATED) as z:
    assert "run-config.json" in z.namelist()
    assert not any(Path(name).name.startswith(".env") for name in z.namelist())
    for package in ["sharp-linux-x64", "sharp-libvips-linux-x64"]:
        prefix = "node_modules/@img/" + package
        pkg = lock[prefix]
        assert pkg["resolved"].startswith("https://registry.npmjs.org/@img/")
        body = urllib.request.urlopen(pkg["resolved"], timeout=90).read()
        assert "sha512-" + base64.b64encode(hashlib.sha512(body).digest()).decode() == pkg["integrity"]
        with tarfile.open(fileobj=io.BytesIO(body), mode="r:gz") as bundle:
            for entry in bundle:
                if not entry.isfile(): continue
                assert entry.name.startswith("package/") and ".." not in entry.name
                name = prefix + "/" + entry.name[len("package/"):]
                if name not in z.namelist():
                    z.writestr(name, bundle.extractfile(entry).read())
        print("Packaged", package, pkg["version"])
data["timestamp"] = int(time.time()*1000)
manifest.write_text(json.dumps(data),encoding="utf8")
