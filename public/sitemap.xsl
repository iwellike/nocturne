<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9" exclude-result-prefixes="s">
<xsl:output method="html" encoding="UTF-8"/>
<xsl:template match="/">
<html lang="tr">
<head>
  <title>XML Site Haritası | Nocturne</title>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <link rel="stylesheet" href="/css/style.css"/>
</head>
<body>
<main class="container atlas">
  <header class="atlas-head"><h1>XML Site Haritası</h1><a href="/site-haritasi">Aramalı haritaya dön ↗</a></header>
  <section class="atlas-panel atlas-wide">
    <h2 style="--cover:url('/art/glass.jpg')">Nocturne <small><xsl:value-of select="count(s:urlset/s:url)"/> URL</small></h2>
    <ul style="display:block">
      <xsl:for-each select="s:urlset/s:url">
        <li><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></li>
      </xsl:for-each>
    </ul>
  </section>
</main>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
