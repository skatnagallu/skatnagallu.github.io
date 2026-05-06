import os
import re

projects = [
    "APFIMProject",
    "DFT Project",
    "Fun Projects",
    "ML Project",
    "MetallicGlasses Project",
    "Science communication",
    "Steels and HEA Project",
    "Superalloys Project"
]

for proj in projects:
    filepath = os.path.join(proj, 'index.html')
    if not os.path.exists(filepath):
        continue
        
    with open(filepath, 'r') as f:
        content = f.read()

    # Match the glass-panel sections that are currently full-width
    # <section class="py-16 relative z-10 glass-panel mx-4 sm:mx-8 my-8 rounded-2xl text-center">
    #     <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
    
    # We want to remove the glass-panel stuff from the section, and put it on the inner div with max-w-4xl
    def replace_section(match):
        text_center = match.group(1) or ""
        return f'<section class="py-8 relative z-10{text_center}">\n        <div class="glass-panel max-w-4xl mx-auto px-6 sm:px-10 py-10 rounded-2xl">'
        
    content = re.sub(
        r'<section class="py-16 relative z-10 glass-panel mx-4 sm:mx-8 my-8 rounded-2xl( text-center)?">\s*<div class="max-w-[a-z0-9]+ mx-auto px-4 sm:px-6 lg:px-8">',
        replace_section,
        content
    )
    
    # Also fix the CTA box to be max-w-4xl so they all match exactly
    content = content.replace(
        '<div class="glass-panel mx-4 sm:mx-auto max-w-3xl p-8 rounded-2xl border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.1)]">',
        '<div class="glass-panel mx-4 sm:mx-auto max-w-4xl px-6 sm:px-10 py-10 rounded-2xl border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.1)]">'
    )

    with open(filepath, 'w') as f:
        f.write(content)

print("Box sizes normalized across all subpages.")
