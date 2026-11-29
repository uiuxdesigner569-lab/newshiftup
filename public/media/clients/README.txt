Client logos go here, named exactly as the sidecars in src/assets/clients/ expect:

  sherbeni-academy-new.png   big-hero-robotics.png   hope-team.png
  kitopia-lab.png            al-afdal.png            h-e.png
  ghoniem.png                sigma-academy.png       perfect-technology-new.png
  nish-academy.png           bit-w-byte.png           ceo-business-school.png
  perfect-technology.png (unused)

After dropping files in, run:

  node scripts/sync-assets.mjs

That points each sidecar at its file and stamps a content hash on the URL so
browsers cannot serve a stale copy. Until a file exists its sidecar is marked
`missing` and OurClientsSection renders the client name as a wordmark — no
image request, so no 404 in the console.
