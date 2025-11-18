import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

export const ourFileRouter = {
  imageUploader: f({ 
    image: { 
      maxFileSize: "4MB", 
      maxFileCount: 1 
    } 
  })
    .onUploadComplete(async ({ metadata, file }) => {
      try {
        console.log("✅ Upload complete for file:", file.name);
        // Use ufsUrl instead of deprecated url
        const fileUrl = (file as any).ufsUrl || file.url;
        console.log("📎 File URL:", fileUrl);
        return { url: fileUrl };
      } catch (error: any) {
        // Even if metadata registration fails, return the file URL
        console.warn("⚠️ Metadata registration warning (non-critical):", error.message);
        const fileUrl = (file as any).ufsUrl || file.url;
        return { url: fileUrl };
      }
    }),
  pdfUploader: f({ 
    pdf: { 
      maxFileSize: "16MB", 
      maxFileCount: 1 
    } 
  })
    .onUploadComplete(async ({ metadata, file }) => {
      try {
        console.log("✅ Upload complete for file:", file.name);
        // Use ufsUrl instead of deprecated url
        const fileUrl = (file as any).ufsUrl || file.url;
        console.log("📎 File URL:", fileUrl);
        return { url: fileUrl };
      } catch (error: any) {
        // Even if metadata registration fails, return the file URL
        console.warn("⚠️ Metadata registration warning (non-critical):", error.message);
        const fileUrl = (file as any).ufsUrl || file.url;
        return { url: fileUrl };
      }
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;

