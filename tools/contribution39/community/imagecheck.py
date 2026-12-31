"""Decode a single image from stdin and emit a new metadata-free JPEG."""
import io
import resource
import sys

def preview(raw,ext):
    from PIL import Image,ImageOps
    fmt={'png':'PNG','jpg':'JPEG'}[ext]
    if not raw.endswith(b'\xff\xd9' if ext=='jpg' else b'\x00\x00\x00\x00IEND\xaeB\x60\x82'):
        raise ValueError('Incomplete image')
    with Image.open(io.BytesIO(raw),formats=[fmt]) as test:
        if test.width*test.height>20_000_000 or getattr(test,'is_animated',False) or getattr(test,'n_frames',1)!=1:
            raise ValueError('Unsupported image')
        test.verify()
    with Image.open(io.BytesIO(raw),formats=[fmt]) as im:
        im.thumbnail((720,720))
        thumb=ImageOps.exif_transpose(im).convert('RGBA')
        clean=Image.new('RGB',thumb.size,'white')
        clean.paste(thumb,mask=thumb.getchannel('A'))
        clean.save(sys.stdout.buffer,format='JPEG',quality=82)

if __name__=='__main__':
    resource.setrlimit(resource.RLIMIT_CPU,(4,5))
    resource.setrlimit(resource.RLIMIT_FSIZE,(0,0))
    try:
        preview(sys.stdin.buffer.read(12*1024*1024+1),sys.argv[1])
    except Exception:
        sys.exit(1)
