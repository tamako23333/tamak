{{- $pictures := dict -}}
{{- range slice "window" "vase" "bird" "printer" "dusk" "midnight" "album" "run" -}}
  {{- $png := resources.Get (printf "photos/%s.png" .) -}}
  {{- $webp := $png.Process "webp q86" -}}
  {{- $file := resources.Copy (printf "tamako/%s.webp" .) $webp -}}
  {{- $pictures = merge $pictures (dict . (strings.TrimPrefix "/" $file.RelPermalink)) -}}
{{- end -}}
const pics = {{ $pictures | jsonify }};
const spec = {{ (resources.Get "templates/submission.md").Content | jsonify }};
const invitationTemplate = {{ (resources.Get "templates/invitation.html").Content | jsonify }};
const egg = 'tamako/tamako-icon.svg';
const infoFile = 'tamako/art-prompts.txt';
const videoSrc = 'tamako/dusk.webm';
const runSrc = 'tamako/run.webm';
