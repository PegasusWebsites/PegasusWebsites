import shutil
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
base='/usr/share/fonts/truetype/google-fonts/ofl/'
out='/home/claude/chaveon/assets/fonts/'
U="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+20AC,U+2122,U+2190-2193,U+2212"
def make(src,dst,limits=None):
    f=TTFont(src)
    if limits: f=instancer.instantiateVariableFont(f,limits)
    opt=subset.Options(); opt.flavor='woff2'; opt.layout_features=['kern','liga','tnum','case','locl','ccmp','mark','mkmk']
    s=subset.Subsetter(opt); s.populate(unicodes=subset.parse_unicodes(U)); s.subset(f)
    f.flavor='woff2'; f.save(out+dst)
make(base+'anton/Anton-Regular.ttf','anton-latin.woff2')
make(base+'dmsans/DMSans[opsz,wght].ttf','dmsans-latin.woff2',{'opsz':14,'wght':(400,700)})
shutil.copy(base+'anton/OFL.txt',out+'OFL-Anton.txt'); shutil.copy(base+'dmsans/OFL.txt',out+'OFL-DMSans.txt')
