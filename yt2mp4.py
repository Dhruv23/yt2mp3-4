import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import yt_dlp

# -----------------------------------------------------------
# Helper function: fetch available formats (resolutions/bitrates)
# -----------------------------------------------------------
def fetch_formats():
    url = url_entry.get().strip()
    if not url:
        messagebox.showerror("Error", "Please enter a YouTube link.")
        return

    ydl_opts = {"quiet": True, "skip_download": True}

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
    except Exception as e:
        messagebox.showerror("Error", f"Failed to fetch video info:\n{e}")
        return

    # Clear options
    format_dropdown["values"] = []
    selected_format.set("")

    # MP4 options (video formats)
    if format_type.get() == "MP4":
        formats = []
        for f in info.get("formats", []):
            if f.get("vcodec") != "none":   # video present
                resolution = f.get("resolution")
                fps = f.get("fps")
                format_id = f.get("format_id")

                if resolution:
                    label = f"{resolution} {fps}fps (ID {format_id})"
                    formats.append(label)

        if not formats:
            messagebox.showerror("Error", "No MP4 resolutions found.")
            return

        format_dropdown["values"] = formats

    # MP3 options (audio formats)
    elif format_type.get() == "MP3":
        formats = []
        for f in info.get("formats", []):
            if f.get("acodec") != "none" and f.get("vcodec") == "none":
                abr = f.get("abr")
                format_id = f.get("format_id")
                if abr:
                    label = f"{abr} kbps (ID {format_id})"
                    formats.append(label)

        if not formats:
            messagebox.showerror("Error", "No MP3 bitrates found.")
            return

        format_dropdown["values"] = formats

# -----------------------------------------------------------
# Download function
# -----------------------------------------------------------
def download_video():
    url = url_entry.get().strip()
    if not url:
        messagebox.showerror("Error", "Enter a YouTube link before downloading.")
        return

    fmt = selected_format.get()
    if not fmt:
        messagebox.showerror("Error", "Select a resolution/bitrate.")
        return

    # Extract format ID from label
    try:
        format_id = fmt.split("ID ")[1].replace(")", "")
    except:
        messagebox.showerror("Error", "Invalid format selected.")
        return

    save_path = filedialog.askdirectory()
    if not save_path:
        return

    output_template = f"{save_path}/%(title)s.%(ext)s"

    # ----------- FIXED MP4 LOGIC (adds audio!) ----------
    if format_type.get() == "MP4":
        ydl_opts = {
            # Download selected *video* + best available *audio*
            "format": f"{format_id}+bestaudio",
            "merge_output_format": "mp4",
            "outtmpl": output_template,
            "postprocessors": [{
                "key": "FFmpegVideoConvertor",
                "preferedformat": "mp4"
            }],
        }

    # ----------- MP3 stays same -----------
    else:  
        ydl_opts = {
            "format": format_id,
            "outtmpl": output_template,
            "postprocessors": [
                {"key": "FFmpegExtractAudio", "preferredcodec": "mp3"}
            ]
        }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])
        messagebox.showinfo("Success", "Downloaded successfully with audio!")
    except Exception as e:
        messagebox.showerror("Error", f"Download failed:\n{e}")


# -----------------------------------------------------------
# GUI Setup
# -----------------------------------------------------------
root = tk.Tk()
root.title("YouTube Downloader")
root.geometry("420x330")
root.resizable(False, False)

title_label = ttk.Label(root, text="YouTube → MP3 / MP4 Converter", font=("Segoe UI", 14, "bold"))
title_label.pack(pady=10)

# URL Input
url_frame = ttk.Frame(root)
url_frame.pack(pady=5)

ttk.Label(url_frame, text="YouTube Link:").pack(anchor="w")
url_entry = ttk.Entry(url_frame, width=50)
url_entry.pack()

# Format Type
format_type = tk.StringVar(value="MP4")

format_frame = ttk.Frame(root)
format_frame.pack(pady=10)

ttk.Radiobutton(format_frame, text="MP4 (video)", variable=format_type, value="MP4").grid(row=0, column=0, padx=10)
ttk.Radiobutton(format_frame, text="MP3 (audio)", variable=format_type, value="MP3").grid(row=0, column=1, padx=10)

# Fetch button
fetch_btn = ttk.Button(root, text="Fetch Available Formats", command=fetch_formats)
fetch_btn.pack(pady=5)

# Resolution / Bitrate dropdown
selected_format = tk.StringVar()
format_dropdown = ttk.Combobox(root, textvariable=selected_format, width=40, state="readonly")
format_dropdown.pack(pady=10)

# Download button
download_btn = ttk.Button(root, text="Download", command=download_video)
download_btn.pack(pady=15)

root.mainloop()
