function byName( files:Record<string,string> ) {
	return Object.fromEntries(
		Object.entries(files).map(([path,url]) => [path.split("/").pop()!.replace(/\.\w+$/,"") , url])
	);
}

export const ICONS       = byName(import.meta.glob<string>("./links/*.png"       , { eager:true , import:"default" }));
export const CONTROLLERS = byName(import.meta.glob<string>("./controllers/*.png" , { eager:true , import:"default" }));
export const FLASH       = byName(import.meta.glob<string>("./flash/*.webp"  , { eager:true , import:"default" }));
