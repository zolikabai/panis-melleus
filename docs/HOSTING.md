# Putting it on a website

`site/` is the whole website: static files, no server program. Copy it into the folder of any web server; every address in it is relative, so a folder
such as `/panis-melleus/` is as good as a name of its own.

For a page of your own, one file is enough: put the finished house beside your page and add

```html
<iframe src="panis-melleus.html" title="My house" style="width:100%;height:620px;border:0"></iframe>
```

Recommended headers, if you can set them (an nginx example; the pages already carry a stricter policy of their own):

```nginx
add_header X-Content-Type-Options nosniff always;
add_header Referrer-Policy no-referrer always;
add_header Content-Security-Policy "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-src 'self'; base-uri 'none'; form-action 'none'" always;
```

Everything in the files is public, the words and addresses in the house as well.
