"use client";

import { useRef, useState } from "react";
import { processPdfFile } from "./actions";
import { DocumentLibrary } from "./document-library";
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Alert, AlertTitle, AlertDescription} from "@/components/ui/alert"
import { Loader2} from "lucide-react"

export default function Upload(){
  const [isLoading, setIsLoading] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{
    type: "error" | "success",
    text: string
  } | null>(null)

  const variant = message?.type === "error" ? "destructive" : "default"
  const title = message?.type === "error" ? "Error" : "Success"

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>){
    const file = e.target.files?.[0]
    if(!file) return
    setIsLoading(true)
    setMessage(null)

    try {
      const formData = new FormData()
      formData.append("pdf",file)

      const result = await processPdfFile(formData)

      if(result.success) {
        setMessage({
          type: "success",
          text: result.message || "File uploaded Successfully"
        });
      } else {
        setMessage({
          type: "error",
          text: result.error || "Failed to process the PDF"
        })
      }
    } catch {
      setMessage({
        type: "error",
        text: "An error occured while uploading the PDF"
      })
    } finally {
      e.target.value = ""
      setIsLoading(false)
      setRefreshKey((key) => key + 1)
    }
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          PDF Upload
        </h1>
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Label htmlFor="pdf-upload">Upload PDF file</Label>
              <Input
                id="pdf-upload"
                ref={fileInput}
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                disabled={isLoading}
                className="mt-2"
              />
            </div>
            {isLoading && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-muted-foreground">Processing PDF</span>
              </div>
            )}
            {message && (
              <Alert variant={variant}>
                <AlertTitle>{title}</AlertTitle>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
        <DocumentLibrary
          refreshKey={refreshKey}
          onRetry={() => fileInput.current?.click()}
        />
      </div>
    </div>
  )
}