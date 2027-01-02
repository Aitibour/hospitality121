<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function respond($value,$status=200){
 http_response_code($status);
 echo json_encode($value,JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
 exit;
}
function fail($message,$status){respond(['error'=>$message],$status);}
function readData($file){
 $text=file_get_contents($file);
 if($text===false)throw new RuntimeException();
 if(substr($file,-4)==='.php'){
  if(strpos($text,"<?php exit; ?>\n")!==0)throw new RuntimeException();
  $text=substr($text,15);
 }
 return json_decode($text,true,512,JSON_THROW_ON_ERROR);
}
try{
 $method=$_SERVER['REQUEST_METHOD'];
 $route=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
 $dir=__DIR__.'/.h121/';
 if($route==='/h121-form'){
  if($method!=='POST')fail('Method not allowed',405);
  if(strpos($_SERVER['CONTENT_TYPE']??'','application/x-www-form-urlencoded')!==0)fail('Form encoding required',415);
  if((int)($_SERVER['CONTENT_LENGTH']??0)>8192)fail('Request too large',413);
  $origin=$_SERVER['HTTP_ORIGIN']??'';
  if($origin!=='' && $origin!=='https://'.strtolower($_SERVER['HTTP_HOST']))fail('Same-origin request required',403);
  $kind=$_POST['form-name']??'';
  if(!in_array($kind,['contact','resource-download'],true))fail('Unknown form',400);
  if(!empty($_POST['bot-field']))respond(['ok'=>true]);
  $get=function($key,$max){
   $value=$_POST[$key]??'';
   if(!is_string($value)||strlen($value)>$max)return null;
   return trim($value);
  };
  $name=$get('name',120);
  $email=$get('email',254);
  if(!$name||strlen($name)<2||!$email||!filter_var($email,FILTER_VALIDATE_EMAIL))fail('Invalid form',400);
  if($kind==='contact'){
   $enquiry=$get('enquiry',80);
   $message=$get('message',2000);
   if(!$enquiry||!$message||strlen($message)<10)fail('Invalid form',400);
   $body="Hospitality121 contact enquiry\n\nName: $name\nEmail: $email\nType: $enquiry\n\n$message";
  }else{
   $company=$get('company',160);
   $role=$get('role',120);
   $report=$get('report',120);
   if(!$company||!$role||!$report)fail('Invalid form',400);
   $body="Hospitality121 resource enquiry\n\nName: $name\nEmail: $email\nCompany: $company\nRole: $role\nReport: $report";
  }
  $subject=$kind==='contact'?'Hospitality121 contact enquiry':'Hospitality121 resource enquiry';
  // Keep the submission on this host even when the mail transport is unavailable.
  $folder=$dir.'enquiries/';
  if(!is_dir($folder) && !mkdir($folder,0700,true) && !is_dir($folder))throw new RuntimeException();
  $id=bin2hex(random_bytes(16));
  $record=['id'=>$id,'receivedAt'=>gmdate('c'),'kind'=>$kind,'name'=>$name,'email'=>$email,'body'=>$body];
  $bytes="<?php exit; ?>\n".json_encode($record,JSON_THROW_ON_ERROR);
  $path=$folder.$id.'.php';
  $file=fopen($path,'x');
  if(!$file)throw new RuntimeException();
  chmod($path,0600);
  $written=fwrite($file,$bytes);
  $closed=fclose($file);
  if($written!==strlen($bytes)||!$closed){unlink($path);throw new RuntimeException();}
  if(getenv('H121_FORM_TEST')!=='1' && !mail('contact@hospitality121.com',$subject,$body,"From: noreply@hospitality121.com\r\nReply-To: $email"))error_log('Hospitality121 form notification failed for '.$id);
  respond(['ok'=>true]);
 }
 if($route==='/h121-api/daily-hero'){
  if($method!=='GET')fail('Method not allowed',405);
  $feed=readData(__DIR__.'/hero-feed.json');
  $items=array_values(array_filter($feed['items'],function($v){
   return empty($v['rss']) && preg_match('/^[a-z0-9-]+$/D',$v['slug']??'') && $v['href']==='/content/'.$v['slug'];
  }));
  respond(['updatedAt'=>gmdate('c'),'items'=>array_slice($items,0,8)],$items?200:503);
 }
 if($route==='/h121-api/social-health'){
  $auth=$_SERVER['HTTP_AUTHORIZATION']??$_SERVER['REDIRECT_HTTP_AUTHORIZATION']??'';
  if(strpos($auth,'Bearer ')!==0 || !hash_equals('602b8b9b62f776760168f7731029f07ece88c580fc024e223de803bf067b7f28',hash('sha256',substr($auth,7))))fail('Unauthorized',401);
  if($method!=='GET')fail('Method not allowed',405);
  if(!is_file($dir.'status.php'))fail('Health check pending',503);
  respond(readData($dir.'status.php'));
 }
 if($route!=='/h121-api/article-views')fail('Not found',404);
 if(!in_array($method,['GET','POST'],true))fail('Method not allowed',405);
 $valid=[];
 foreach(readData(__DIR__.'/search-index.json') as $i)
  if(in_array($i['type'],['news','blog','article'],true))$valid[$i['slug']]=true;
 if($method==='GET'){
  $q=$_GET['slugs']??'';
  if(!is_string($q))fail('Invalid articles',400);
  $slugs=array_unique(array_filter(explode(',',$q)));
  if(!$slugs || count($slugs)>20 || array_diff_key(array_flip($slugs),$valid))fail('Invalid articles',400);
 }else{
  $origin=$_SERVER['HTTP_ORIGIN']??'';
  if(!in_array($origin,['https://hospitality121.com','https://www.hospitality121.com'],true) ||
     $origin!=='https://'.strtolower($_SERVER['HTTP_HOST']))fail('Same-origin request required',403);
  if(strpos($_SERVER['CONTENT_TYPE']??'','application/json')!==0)fail('JSON required',415);
  $body=file_get_contents('php://input',false,null,0,513);
  if(strlen($body)>512)fail('Request too large',413);
  $data=json_decode($body,true);
  $slug=$data['slug']??null;
  $session=$data['session']??null;
  if(!is_string($slug)||!isset($valid[$slug])||!is_string($session)||
    !preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/iD',$session))fail('Invalid view',400);
  $slugs=[$slug];
 }
 $history=readData($dir.'baseline.php');
 $counts=[];
 foreach($slugs as $slug){
  $path=$dir.'views-'.hash('sha256',$slug).'.php';
  $seen=array_fill_keys($history[$slug]??[],true);
  if($method==='POST'||is_file($path)){
   $lock=fopen($path.'.lock','c');
   if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException();
   clearstatcache(true,$path);
   $local=is_file($path)?readData($path):[];
   $seen+=$local;
   if($method==='POST'){
    $hash=hash('sha256',$session);
    $recorded=!isset($seen[$hash]);
    if($recorded){
     $seen[$hash]=$local[$hash]=true;
     $bytes="<?php exit; ?>\n".json_encode($local,JSON_THROW_ON_ERROR);
     if(file_put_contents($path.'.tmp',$bytes)!==strlen($bytes)||!rename($path.'.tmp',$path))throw new RuntimeException();
    }
   }
   fclose($lock);
  }
  $counts[$slug]=count($seen);
 }
 respond(['counts'=>$counts]+($method==='POST'?['recorded'=>$recorded]:['metric'=>'article sessions','since'=>'2026-10-29']));
}catch(Throwable $e){fail('Service temporarily unavailable',503);}
