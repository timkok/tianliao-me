"""Materialize the reviewed text overlay and immutable original files in a new directory."""
import argparse,hashlib,zipfile
from pathlib import Path, PurePosixPath

root=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser()
ap.add_argument('original',type=Path,help='Original public source ZIP, dated 2026-12-14')
ap.add_argument('destination',type=Path,help='New, empty directory outside this tree')
args=ap.parse_args()
sha=lambda data:hashlib.sha256(data).hexdigest()
if sha(args.original.read_bytes())!='1cb260cc0486a139790f883e1112d547cd204d13bc32fdbf19794230114d9501':
    raise SystemExit('Wrong ZIP. Do not use a production checkout.')
dest=args.destination.resolve()
if dest.exists() or root in dest.parents:
    raise SystemExit('Provide a new destination outside this checkout.')
contents={}
with zipfile.ZipFile(args.original) as original:
    for record in (root/'SHA256SUMS.v24').read_text().splitlines():
        digest,filename=record.split('  ',1)
        path=PurePosixPath(filename)
        if path.is_absolute() or '..' in path.parts or str(path)!=filename:
            raise ValueError('Unexpected path')
        if (root/path).is_file():
            data=(root/path).read_bytes()
        else:
            data=original.read('public/read/d22/index.html' if filename=='public/read/collection-guide-source/index.html' else filename)
        if sha(data)!=digest:raise ValueError('Review changes to '+filename)
        contents[path]=data
contents[PurePosixPath('SHA256SUMS.v24')]=(root/'SHA256SUMS.v24').read_bytes()
dest.mkdir()
for path,data in contents.items():
    (dest/path).parent.mkdir(parents=True,exist_ok=True)
    (dest/path).write_bytes(data)
print(len(contents),'verified files reconstructed.')
