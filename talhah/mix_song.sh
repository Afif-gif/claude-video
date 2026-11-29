#!/bin/bash
# Mix client-supplied song (from 0s, trimmed to video length, fade out under end card) with the SFX stem.
# usage: mix_song.sh song.mp3 sfx.wav out.wav
ffmpeg -v error -y -i "$1" -i "$2" -filter_complex "[0:a]atrim=0:27.27,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=11,afade=t=in:d=0.05,afade=t=out:st=25.4:d=1.87[m];[1:a]volume=0.55[s];[m][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[a]" -map "[a]" -ar 48000 "$3"
