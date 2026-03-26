#!/bin/bash
# Script de compression photos BBShots
# Redimensionne à max 1000px, qualité 75% JPEG

PHOTOS_SRC="/c/Users/jtoma/Documents/Projects/bbshots/Photos NOA"
DEST="/c/Users/jtoma/Documents/Projects/bbshots/images/projects"
MAX_PER_PROJECT=12

compress_images() {
  local src_dir="$1"
  local dest_dir="$2"
  local max="${3:-$MAX_PER_PROJECT}"

  mkdir -p "$dest_dir"

  find "$src_dir" -maxdepth 1 -type f \( -iname "*.jpg" -o -iname "*.jpeg" -o -iname "*.png" \) \
    | sort | head -"$max" | while read -r img; do
    filename=$(basename "$img")
    base="${filename%.*}"
    out="$dest_dir/${base}.jpg"
    if [ ! -f "$out" ]; then
      magick "$img" -resize "1000x1000>" -quality 75 -strip "$out" 2>/dev/null
      echo "  ✓ $filename"
    else
      echo "  - $filename (déjà compressé)"
    fi
  done
}

compress_from_subfolders() {
  local src_dir="$1"
  local dest_dir="$2"
  local max="${3:-$MAX_PER_PROJECT}"
  local count=0

  mkdir -p "$dest_dir"

  # Parcourir tous les sous-dossiers
  for subdir in "$src_dir"/*/; do
    [ -d "$subdir" ] || continue
    remaining=$((max - count))
    [ $remaining -le 0 ] && break

    per_sub=$((remaining / 2 + 1))
    [ $per_sub -gt 6 ] && per_sub=6

    files=$(find "$subdir" -maxdepth 1 -type f \( -iname "*.jpg" -o -iname "*.jpeg" -o -iname "*.png" \) | sort | head -"$per_sub")
    while IFS= read -r img; do
      [ -z "$img" ] && continue
      filename=$(basename "$img")
      base="${filename%.*}"
      # préfixer avec nom du sous-dossier pour éviter conflits
      subname=$(basename "$subdir")
      out="$dest_dir/${subname}_${base}.jpg"
      if [ ! -f "$out" ]; then
        magick "$img" -resize "1000x1000>" -quality 75 -strip "$out" 2>/dev/null
        echo "  ✓ $subname / $filename"
        count=$((count + 1))
      fi
    done <<< "$files"
  done
}

echo "=== CONCERTS ==="

echo "→ Blow (Gims, Heuss, OG)"
compress_from_subfolders "$PHOTOS_SRC/Blow" "$DEST/blow" 12

echo "→ Caribana"
compress_from_subfolders "$PHOTOS_SRC/Caribana" "$DEST/caribana" 12

echo "→ Estivale"
compress_from_subfolders "$PHOTOS_SRC/Estivale" "$DEST/estivale" 12

echo "→ Fluo 2025"
compress_from_subfolders "$PHOTOS_SRC/Fluo 2025" "$DEST/fluo-2025" 15

echo "→ Leto"
compress_from_subfolders "$PHOTOS_SRC/Leto" "$DEST/leto" 12

echo "→ MAD"
compress_images "$PHOTOS_SRC/MAD/FinalMad" "$DEST/mad" 12

echo "→ Osirus Jack"
compress_images "$PHOTOS_SRC/Osirus Jack/FInal" "$DEST/osirus-jack" 12

echo "→ Soluna"
compress_from_subfolders "$PHOTOS_SRC/Soluna" "$DEST/soluna" 12

echo "→ Summit Festival"
compress_from_subfolders "$PHOTOS_SRC/Summit" "$DEST/summit" 12

echo "→ TayC"
compress_images "$PHOTOS_SRC/TayC/FinalTayC" "$DEST/tayc" 12

echo "→ TK En Scred"
compress_from_subfolders "$PHOTOS_SRC/TKEnscred" "$DEST/tk-enscred" 12

echo ""
echo "=== SPORT ==="

echo "→ Dino"
compress_from_subfolders "$PHOTOS_SRC/Dino" "$DEST/dino" 12

echo "→ Eurobasket"
compress_images "$PHOTOS_SRC/Eurobasket/Final" "$DEST/eurobasket" 12

echo "→ Suisse-Irlande"
compress_images "$PHOTOS_SRC/Suisse-Irlande/Final" "$DEST/suisse-irlande" 12

echo "→ Suisse-Kosovo"
compress_images "$PHOTOS_SRC/SuisseKosovo" "$DEST/suisse-kosovo" 12

echo "→ Volkan Oezdemir"
compress_images "$PHOTOS_SRC/Volkan Oezdemir/VolkanFinal" "$DEST/volkan" 12

echo ""
echo "=== LIFESTYLE ==="

echo "→ Despo"
compress_from_subfolders "$PHOTOS_SRC/Despo" "$DEST/despo" 12

echo "→ Genezio"
compress_from_subfolders "$PHOTOS_SRC/Genezio" "$DEST/genezio" 15

echo "→ Genezio Bellagio"
compress_from_subfolders "$PHOTOS_SRC/Genezio Bellagio" "$DEST/genezio-bellagio" 12

echo "→ Golden Coast"
compress_images "$PHOTOS_SRC/GoldenCoast/Final" "$DEST/golden-coast" 12

echo "→ Marina"
compress_images "$PHOTOS_SRC/Marina Final/Final" "$DEST/marina" 12

echo ""
echo "=== TERMINÉ ==="
echo "Comptage des fichiers compressés :"
find "$DEST" -name "*.jpg" | wc -l
