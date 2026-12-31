"""Reject unsupported PDFs in a disposable, time-limited parser process."""
import io, sys, resource
resource.setrlimit(resource.RLIMIT_CPU,(4,5))
resource.setrlimit(resource.RLIMIT_FSIZE,(0,0))
from pypdf import PdfReader
from pypdf.generic import IndirectObject,DictionaryObject,ArrayObject

def inspect(raw):
    if not raw.startswith(b'%PDF-') or not raw.rstrip().endswith(b'%%EOF'): return False
    pdf=PdfReader(io.BytesIO(raw),strict=True)
    if pdf.is_encrypted or not 1<=len(pdf.pages)<=200:return False
    pending=[pdf.trailer]
    # Include indirect and unreferenced objects. Never extract attachments or execute actions.
    for gen,objects in pdf.xref.items():
        if gen!=65535:
            pending.extend(IndirectObject(key,gen,pdf) for key in objects if key)
    seen=set()
    forbidden={'/JS','/JavaScript','/OpenAction','/AA','/EmbeddedFiles','/EF','/AcroForm','/XFA','/RichMedia','/Launch'}
    for _ in range(75000):
        if not pending:return True
        obj=pending.pop()
        if isinstance(obj,IndirectObject):
            key=(obj.idnum,obj.generation)
            if key in seen:continue
            seen.add(key)
            obj=obj.get_object()
        if isinstance(obj,DictionaryObject):
            if forbidden.intersection(obj.keys()):return False
            if str(obj.get('/S','')) in {'/Launch','/JavaScript','/SubmitForm','/ImportData','/GoToR','/Rendition'}:return False
            if str(obj.get('/Type',''))=='/EmbeddedFile':return False
            pending.extend(obj.values())
        elif isinstance(obj,ArrayObject):pending.extend(obj)
    return False

if __name__=='__main__':
    try:ok=inspect(sys.stdin.buffer.read(12*1024**2+1))
    except Exception:ok=False
    sys.exit(0 if ok else 1)
