Map.centerObject(roi, 10);
//Map.addLayer(roi);
// Load Landsat 8 data and filter by date and region of interest
var image_oct = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
    .filterDate('2016-10-11', '2016-11-11')
    .filterBounds(roi)
    .filter(ee.Filter.lte('CLOUD_COVER', 5))
    .median().clip(roi);
// Apply scaling factors to the image
function applyScaleFactors(image) {
  var opticalBands = image.select(['SR_B1', 'SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'])
                          .multiply(0.0000275).add(-0.2);
  var thermalBands = image.select('ST_B10').multiply(0.00341802).add(149.0);
  return image.addBands(opticalBands, null, true)
              .addBands(thermalBands, null, true);
}
image_oct = applyScaleFactors(image_oct);

// Calculate NDSI (Normalized Difference Snow Index)
var ndsi_oct = image_oct.normalizedDifference(['SR_B3', 'SR_B6']).rename('NDSI');

// Calculate NDBI (Normalized Difference Built-up Index)
var ndbi_oct = image_oct.normalizedDifference(['SR_B6', 'SR_B5']).rename('NDBI');

// Add NDSI and NDBI as bands to the image
image_oct = image_oct.addBands(ndbi_oct).addBands(ndsi_oct);

// Visualization parameters for true color image
var visualization = {
  bands: ['SR_B4', 'SR_B3', 'SR_B2'],
  min: 0.0,
  max: 0.3,
};

// Add true color image to the map
Map.centerObject(roi, 10);
Map.addLayer(image_oct, visualization, 'True Color October');

// Merge training feature collections
var label = 'class';
var post_training = post_barren.merge(post_snow).merge(post_forest).merge(post_water).merge(post_builtup);

// // Select bands for classification (including NDSI and NDBI)
// var bands = ['SR_B1', 'SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7', 'NDSI', 'NDBI'];
// var input = image.select(bands);

// Sample training points from the image
var trainImage_oct = image_oct.sampleRegions({
  collection: post_training,
  properties: [label],
  scale: 30
});
var classifier_oct = ee.Classifier.smileRandomForest(100).train({
  features: trainImage_oct,
  classProperty: label,
  inputProperties: ['SR_B1', 'SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7', 'NDSI', 'NDBI'] // Select relevant bands
});
// var smile_oct=ee.Classifier.smileCart().train(
//   trainImage_oct, label,
//   ['SR_B1', 'SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7', 'NDSI', 'NDBI'] )
var classifiedImage_oct = image_oct.classify(classifier_oct);
//var calssifeid_oct=image_oct.classify(smile_oct)
// Visualization parameters for classification
var palette = ['#ffff00', '#ffffff', '#008000', '#3a22db', '#ff0000']; // Colors for classes
var visParams = {min: 0, max: 5, palette: palette};
Map.addLayer(classifiedImage_oct, visParams, 'Classified Image October');
//Map.addLayer(calssifeid_oct, visParams, 'Classified Image October(Smile)');
Export.image.toDrive({
  image: classifiedImage_oct,
  description: 'classified_Image_Oct',
  folder: 'EarthEngine',
  fileNamePrefix: 'classified_Image_Oct',
  region: roi, 
  scale: 30,
  maxPixels: 1e13
 });


///////SEPTEMBER//////////////////////
var image_sept = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
    .filterDate('2016-08-01', '2016-10-09')
    .filterBounds(roi)
    .filter(ee.Filter.lte('CLOUD_COVER', 8))
    .median().clip(roi);  // Combine images into a single composite
image_sept = applyScaleFactors(image_sept);

// Calculate NDSI (Normalized Difference Snow Index)
var ndsi_sept = image_sept.normalizedDifference(['SR_B3', 'SR_B6']).rename('NDSI');

// Calculate NDBI (Normalized Difference Built-up Index)
var ndbi_sept = image_sept.normalizedDifference(['SR_B6', 'SR_B5']).rename('NDBI');

// Add NDSI and NDBI as bands to the image
image_sept = image_sept.addBands(ndbi_sept).addBands(ndsi_sept);

// Add true color image to the map
Map.centerObject(roi, 10);
Map.addLayer(image_oct, visualization, 'True Color September');

// Merge training feature collections
var label = 'class';
var training = BareLand.merge(Snow).merge(Forest).merge(Water).merge(Builtup);

// Sample training points from the image
var trainImage_sept = image_sept.sampleRegions({
  collection: training,
  properties: [label],
  scale: 30
});
var classifier_sept = ee.Classifier.smileRandomForest(100).train({
  features: trainImage_sept,
  classProperty: label,
  inputProperties: ['SR_B1', 'SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7', 'NDSI', 'NDBI'] // Select relevant bands
});
//var smile_sept=ee.Classifier.smileCart().train(trainImage_sept, label,['SR_B1', 'SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7', 'NDSI', 'NDBI']);
var classifiedImage_sept = image_sept.classify(classifier_sept);
//var calssifeid_sept=image_sept.classify(smile_sept)
// Visualization parameters for classification
var palette = ['#ffff00', '#ffffff', '#008000', '#3a22db', '#ff0000']; // Colors for classes
var visParams = {min: 0, max: 5, palette: palette};
Map.addLayer(classifiedImage_sept, visParams, 'Classified Image September');
// Map.addLayer(calssifeid_sept, visParams, 'Classified Image September(Smile)');
 Export.image.toDrive({
   image: classifiedImage_sept,
   description: 'classifiedImage_sept',
   folder: 'EarthEngine',
   fileNamePrefix: 'classifiedImage_sept',
   region: roi, 
   scale: 30,
   maxPixels: 1e13
 });
 print("----October Classification Accuracy Assessment----");
 var withRandom = trainImage_oct.randomColumn('random');
 var trainingSubset = withRandom.filter(ee.Filter.lt('random', 0.8));
 var testingSubset = withRandom.filter(ee.Filter.gte('random', 0.8));

// Test the classifier
 var testPredictions = testingSubset.classify(classifier_oct);
 var confusionMatrix = testPredictions.errorMatrix('class', 'classification');

 print('Confusion Matrix:', confusionMatrix);
 print('Overall Accuracy:', confusionMatrix.accuracy());
 print('Kappa Coefficient:', confusionMatrix.kappa());

 print("----September Classification Accuracy Assessment----");
 var withRandom = trainImage_sept.randomColumn('random');
 var trainingSubset = withRandom.filter(ee.Filter.lt('random', 0.8));
 var testingSubset = withRandom.filter(ee.Filter.gte('random', 0.8));

// // Test the classifier

 var testPredictions = testingSubset.classify(classifier_sept);
 var confusionMatrix = testPredictions.errorMatrix('class', 'classification');

 print('Confusion Matrix:', confusionMatrix);
 print('Overall Accuracy:', confusionMatrix.accuracy());
 print('Kappa Coefficient:', confusionMatrix.kappa());
