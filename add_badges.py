import os
import re

projects_data = {
    "APFIMProject": ["Field ion microscopy", "Atom probe tomography", "Machine learning", "Data mining", "Python"],
    "DFT Project": ["Density functional theory", "abinitio Molecular dynamics", "S/PHI/nX", "PyIron", "Python"],
    "ML Project": ["Machine Learning", "Principal component analysis", "Clustering", "Image processing", "Data mining", "Classification"],
    "MetallicGlasses Project": ["UHV technologies", "Electron beam deposition", "Molecular beam epitaxy", "Ion beam deposition", "Thin films", "Atom probe tomography", "Field ion microscopy", "SEM", "XRD", "Micro pillar testing"],
    "Steels and HEA Project": ["SEM", "EBSD", "Atom probe", "Field ion microscopy", "TEM", "EDAX", "4DSTEM", "MTEX", "Thermodynamic modelling"],
    "Superalloys Project": ["Atom probe", "SEM", "EBSD", "ECCI", "MTEX"],
    "Science communication": [],
    "Fun Projects": ["Python", "three.js", "Data analytics", "Software development"]
}

for proj, tags in projects_data.items():
    if not tags:
        continue # Skip science communication

    filepath = os.path.join(proj, 'index.html')
    if not os.path.exists(filepath):
        continue
        
    with open(filepath, 'r') as f:
        content = f.read()

    # Create the tags HTML
    tags_html = '\n            <div class="mt-8 flex flex-wrap justify-center gap-2 max-w-3xl mx-auto">\n'
    for tag in tags:
        tags_html += f'                <span class="px-3 py-1 text-sm font-medium text-cyan-300 bg-slate-800/60 border border-cyan-500/30 rounded-full backdrop-blur-md shadow-sm">{tag}</span>\n'
    tags_html += '            </div>\n        </div>\n    </header>'
    
    # We want to insert the tags right before the closing </div>\n    </header> of the Hero section.
    # The current structure has:
    #             ... leading-relaxed">...</p>
    #         </div>
    #     </header>
    
    # Regex to find the end of the header
    content = re.sub(
        r'</p>\n\s*</div>\n\s*</header>',
        r'</p>' + tags_html,
        content
    )

    with open(filepath, 'w') as f:
        f.write(content)

print("Badges added successfully.")
