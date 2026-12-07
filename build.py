s=open('src/shell.html').read()
for k,f in [('AUDIO','audio.js'),('ART','art.js'),('BG','bg.js'),('STORY','story.js'),('GAME','game.js')]:
    s=s.replace('/*__%s__*/'%k, open('src/'+f).read())
open('index.html','w').write(s)
print(len(s))
