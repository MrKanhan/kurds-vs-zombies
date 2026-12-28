/* ---------- where the game runs: opened as a file it is the offline demo, from a server or inside the phone app it is the online game ---------- */
const SERVER=0,HOST_URL='/*@@host*/',IN_APP=!!(window.Capacitor?.isNativePlatform?.()||location.protocol=='capacitor:'),ON=location.protocol!='file:';
