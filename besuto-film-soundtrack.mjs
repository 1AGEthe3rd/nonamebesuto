export function validSoundtrack(file){return !!file&&file.size>0&&file.size<=25000000&&(/^(audio\/)/.test(file.type)||(!file.type&&/\.(mp3|wav|m4a|ogg|aac|webm)$/i.test(file.name)));}
export class SoundtrackPreview{
 constructor(audio,urls=URL){this.audio=audio;this.urls=urls;this.url=null;}
 select(file,authorized){if(!authorized||!validSoundtrack(file))return false;this.clear();this.url=this.urls.createObjectURL(file);this.audio.src=this.url;return true;}
 clear(){this.audio.pause();this.audio.removeAttribute('src');this.audio.load();if(this.url)this.urls.revokeObjectURL(this.url);this.url=null;}
}
