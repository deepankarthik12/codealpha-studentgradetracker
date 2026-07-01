import React, { useState } from "react";
import { Image as ImageIcon, Video, Loader2, Upload } from "lucide-react";

const AIFeaturesView = () => {
  const [activeTab, setActiveTab] = useState<"image" | "video">("image");
  
  // Image State
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageSize, setImageSize] = useState("1K");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Video State
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<string>("");

  const handleImageGenerate = async () => {
    if (!imagePrompt) return;
    setIsGeneratingImage(true);
    try {
      const res = await fetch("/api/gemini/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: imagePrompt, size: imageSize })
      });
      const data = await res.json();
      if (data.imageUrl) setGeneratedImage(data.imageUrl);
      else alert(data.error || "Failed to generate image");
    } catch (err) {
      alert("Error generating image.");
    }
    setIsGeneratingImage(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setVideoFile(file);
      const reader = new FileReader();
      reader.onload = (evt) => {
        setVideoPreview(evt.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoGenerate = async () => {
    if (!videoPreview) return;
    setIsVideoLoading(true);
    setVideoStatus("Starting generation...");
    
    try {
      const base64Data = videoPreview.split(",")[1];
      const mimeType = videoFile?.type || "image/jpeg";

      const res = await fetch("/api/gemini/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBytes: base64Data, mimeType })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const opName = data.operationName;
      setVideoStatus("Generating (this may take a few minutes)...");
      
      // Polling
      const pollInterval = setInterval(async () => {
        const pollRes = await fetch("/api/gemini/video-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operationName: opName })
        });
        const pollData = await pollRes.json();
        
        if (pollData.error) {
          clearInterval(pollInterval);
          setIsVideoLoading(false);
          setVideoStatus(`Error: ${pollData.error.message || "Failed"}`);
        } else if (pollData.done) {
          clearInterval(pollInterval);
          setVideoStatus("Generation complete! Downloading...");
          // Trigger download route (we can just fetch it as blob to display)
          const dlRes = await fetch("/api/gemini/video-download", {
             method: "POST",
             headers: { "Content-Type": "application/json" },
             body: JSON.stringify({ operationName: opName })
          });
          const blob = await dlRes.blob();
          setVideoUrl(URL.createObjectURL(blob));
          setIsVideoLoading(false);
          setVideoStatus("");
        }
      }, 10000); // Poll every 10 seconds

    } catch (err: any) {
      alert("Error: " + err.message);
      setIsVideoLoading(false);
      setVideoStatus("");
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">AI Features</h1>

      <div className="flex border-b border-slate-200 dark:border-slate-700 mb-8">
        <button
          onClick={() => setActiveTab("image")}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors text-sm font-semibold uppercase tracking-wide ${
            activeTab === "image" 
            ? "border-blue-600 text-blue-600" 
            : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Generate Image
        </button>
        <button
          onClick={() => setActiveTab("video")}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors text-sm font-semibold uppercase tracking-wide ${
            activeTab === "video" 
            ? "border-purple-600 text-purple-600" 
            : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
          }`}
        >
          <Video className="w-5 h-5" />
          Animate into Video
        </button>
      </div>

      {activeTab === "image" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col">
            <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4">Prompt</h3>
            <textarea
              className="w-full h-32 p-3 bg-slate-100 dark:bg-slate-900 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white mb-4 resize-none"
              placeholder="E.g., A futuristic classroom with holographic displays..."
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
            />
            <div className="flex items-center gap-4 mb-6">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resolution</label>
              <select 
                value={imageSize} 
                onChange={e => setImageSize(e.target.value)}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-900 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white"
              >
                <option value="1K">1K</option>
                <option value="2K">2K</option>
                <option value="4K">4K</option>
              </select>
            </div>
            <button
              onClick={handleImageGenerate}
              disabled={isGeneratingImage || !imagePrompt}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm uppercase tracking-wide py-3 rounded-lg flex items-center justify-center gap-2 transition-colors mt-auto"
            >
              {isGeneratingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
              {isGeneratingImage ? "Generating..." : "Generate Image"}
            </button>
          </div>
          <div className="bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center min-h-[400px] overflow-hidden relative group">
            {generatedImage ? (
              <img src={generatedImage} alt="Generated" className="w-full h-full object-contain" />
            ) : (
              <div className="text-slate-400 flex flex-col items-center">
                <ImageIcon className="w-12 h-12 mb-2 opacity-50" />
                <p className="text-sm font-medium">Generated image will appear here</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "video" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col">
            <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4">Upload Reference Photo</h3>
            
            <label className="cursor-pointer border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-purple-500 dark:hover:border-purple-400 bg-slate-50 dark:bg-slate-900/50 rounded-xl p-8 flex flex-col items-center justify-center transition-colors mb-6 flex-1">
              {videoPreview ? (
                <img src={videoPreview} alt="Preview" className="h-48 object-contain mb-4" />
              ) : (
                <>
                  <Upload className="w-10 h-10 text-slate-400 mb-4" />
                  <p className="text-slate-600 dark:text-slate-400 font-medium text-center">Click to upload photo<br/><span className="text-xs font-normal">JPG, PNG</span></p>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>

            <button
              onClick={handleVideoGenerate}
              disabled={isVideoLoading || !videoPreview}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm uppercase tracking-wide py-3 rounded-lg flex items-center justify-center gap-2 transition-colors mt-auto"
            >
              {isVideoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
              {isVideoLoading ? "Processing..." : "Generate Video (Veo)"}
            </button>
            {videoStatus && <p className="text-xs font-bold text-center mt-4 text-purple-600 dark:text-purple-400 animate-pulse uppercase tracking-wider">{videoStatus}</p>}
          </div>

          <div className="bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center min-h-[400px] overflow-hidden">
            {videoUrl ? (
              <video src={videoUrl} controls autoPlay loop className="w-full h-full object-contain bg-black" />
            ) : (
              <div className="text-slate-400 flex flex-col items-center">
                <Video className="w-12 h-12 mb-2 opacity-50" />
                <p className="text-sm font-medium">Generated video will appear here</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIFeaturesView;
