# Landsat 8 LULC Classification using Google Earth Engine

This repository contains a GEE script for performing Land Use Land Cover (LULC) classification using **Landsat 8 Collection 2 Level 2** imagery.

## Overview
The script compares two time periods (September and October 2016) using a **Random Forest** classifier (100 trees). It incorporates spectral indices (NDSI and NDBI) to improve detection of snow and built-up areas.

## Features
- **Preprocessing:** Automatic scaling factors and cloud filtering.
- **Indices:** Calculation of NDSI (Snow) and NDBI (Built-up).
- **Classification:** Random Forest machine learning model.
- **Validation:** Accuracy Assessment including Confusion Matrix and Kappa Coefficient.
- **Export:** Results are exported as GeoTIFF to Google Drive.

## Requirements
To run this script in the GEE Code Editor, you need to define the following assets:
- `roi`: A polygon or geometry for the study area.
- **Training Samples:** FeatureCollections for both time periods (e.g., `Forest`, `Water`, `Builtup`, etc.) with a property named `class`.

## How to Use
1. Copy the code from `main.js`.
2. Paste it into the [Google Earth Engine Code Editor](https://code.earthengine.google.com/).
3. Ensure your Geometry and FeatureCollections imports match the variable names in the script.
4. Click **Run**.
