# PASTA=<pasta com f1.jpg..f6.jpg> bash gripe1918_camadas.sh   (fotos NARA/LoC via Wikimedia, dominio publico)
cd $PASTA
run(){ ~/.local/bin/uv run -q --python 3.11 --with transformers --with torch --with "numpy<2" --with pillow --with simple-lama-inpainting python -I "$HOME/.claude/skills/ae-camera-paralaxe/"scripts/foto_camadas.py "$@" 2>&1 | grep -E "^ok|Error|error:" ; }
run f1.jpg camadas funston --foco 0.62 --sepia
run f3.jpg camadas oakland --foco 0.5 --sepia
run f5.jpg camadas enfermeiras --foco 0.33 --sepia
run f4.jpg camadas cruz --foco 0.32 --sepia
run f6.jpg camadas walter --foco 0.62 --sepia
echo FIM
