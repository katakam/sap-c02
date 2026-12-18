BOOK.makeFieldReport = function(f) {
  var from = f.from || (f.path && f.path[0]) || 'Worker';
  var path = Array.isArray(f.path) && f.path.length ? (f.path[0] === from ? f.path.slice() : [from].concat(f.path)) : [from];
  var leaf = path[path.length - 1], many = !!f.many, cond = !!f.conditional;
  var li = many ? Math.min(Math.max(typeof f.listIndex === 'number' ? f.listIndex : 1, 1), Math.max(0, path.length - 1)) : -1;
  var direct = !many && path.length <= 2, before = many ? path.slice(1, li) : path.slice(1, -1);
  var listParent = many ? path[Math.max(0, li - 1)] : path[Math.max(0, path.length - 2)];
  var listObj = many ? path[li] : '', after = many ? path.slice(li + 1) : [];
  var bos = path.slice(0, many && li === path.length - 1 ? path.length : Math.max(1, path.length - 1));
  var sample = f.example || 'Sample value (confirm in tenant)', trail = path.join(' -> ');
  var source = f.source + ' Reporting and Analytics, June 2024, pp. 13–14 and 112, Business Objects and Advanced Report Columns.';
  var file = from.endsWith('(file)');
  var row = file ? 'One incoming payroll line.' : 'One record of type ' + from + (many ? ' before expanding the list.' : '.');
  var columns = [[from + ' identifier', 'Check the unique identifier on your starting record', from==='Worker'?'E1001':'Test record 01']];
  var location = direct ? from : many ? listParent+' → '+listObj : before.join(' → ');
  columns.push([leaf,location,sample]);
  var steps = [
    'Open Business Object Details for '+from+'. Check each label in '+trail+'. Confirm which links return a list.',
    'In Create Custom Report choose Advanced. Pick a data source whose main record is '+from+'. Check which records it excludes before adding filters.'
  ];
  if (direct) steps.push('In Columns, keep Business Object set to '+from+'. Look for '+leaf+'. If available, add it beside the identifier.');
  else if (!many) steps.push('In Columns, look for '+before.join(' → ')+'. If it gives one record, try selecting '+leaf+' there. If necessary, use Lookup Related Value to read the field through a verified single link.');
  else {
    if(before.length)steps.push('Follow '+before.join(' → ')+' first. Confirm you reached the intended '+listParent+' record.');
    steps.push('Check '+listObj+' on '+listParent+'. To keep several matches, use Extract Multi-Instance with a True/False Condition on each item.');
    steps.push('For one result, use Extract Single Instance with a condition, sort order and first or last occurrence.'+(after.length?' Then use Lookup Related Value to read '+after.join(' → ')+'.':'')+' For a count use Count Related Instances.');
  }
  steps.push('Test on the agreed date. Ask the report owner to confirm the account running the report can read the fields.');
  var filters = ['Start with one known test record. Check the date range and the source restrictions before widening the selection.'];
  if(many)filters.push('Apply the item condition to '+listObj+'. Decide whether a '+from+' record with no matches should still appear.');
  var tests = [f.check, many?'Compare records with zero, one and two matches. Check for duplicates and tied dates.':'Compare a populated record and a blank one. Verify access before concluding the value is missing.'];
  var warning = cond?'Candidate path only. A label on a form or in a connector file may have a different report name or no report equivalent. Confirm the object, field and number of values before building.':'Confirm this path in your own environment. Dates, source restrictions and access can change the results.';
  if(file){
    columns=[[leaf,'Incoming file column',sample]];
    steps=['Locate '+leaf+' in the approved sample file layout. Check its position and format.', 'Ask the integration owner where this value is loaded. Check the destination in Report Fields and Business Object Details.', 'Only after confirming a reportable destination, select a matching data source and compare its report column with the test file.'];
    filters=['Compare a single payroll period, worker and result line.'];
    warning='This is a file column. It is not a verified business object or report field.';
  }
  return {id:'r-'+f.id.slice(2),fieldId:f.id,title:f.title,from,aliases:f.aliases,row,path,columns,steps,filters,tests,warning,source};
};
