from PIL import Image
import os
path = 'img/screen.png'
print('exists', os.path.exists(path))
img = Image.open(path).convert('RGBA')
print(img.size, img.mode)
w,h = img.size
coords = [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,h//2)]
print('coords', coords)
for x,y in coords:
    print((x,y), img.getpixel((x,y)))
threshold = 40
count = 0
for r,g,b,a in img.getdata():
    if r<threshold and g<threshold and b<threshold and a>0:
        count += 1
print('near-black count', count)
