import { MapPin, Paperclip, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { Textarea } from '../../components/ui/textarea';
import { fetchCategoriesThunk } from '../../store/categoriesSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearAttachments, uploadFilesThunk } from '../../store/mediaSlice';
import { createReportThunk, ReportVisibility } from '../../store/reportsSlice';

export const CitizenCreateReport: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { categories, loading: categoriesLoading } = useAppSelector(s => s.categories);
  const { loadingCreate } = useAppSelector(s => s.reports);
  const { uploadingFiles, attachments } = useAppSelector(s => s.media);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [visibility, setVisibility] = useState<ReportVisibility>('public');
  const [locationAddress, setLocationAddress] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  useEffect(() => {
    dispatch(fetchCategoriesThunk());
    return () => {
      dispatch(clearAttachments());
    };
  }, [dispatch]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + selectedFiles.length > 5) {
      alert('Maximum 5 files allowed');
      return;
    }
    setSelectedFiles(prev => [...prev, ...files]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let attachmentIds: string[] = [];

    // Upload files first if any
    if (selectedFiles.length > 0) {
      const uploadResult = await dispatch(uploadFilesThunk(selectedFiles));
      if (uploadFilesThunk.fulfilled.match(uploadResult)) {
        attachmentIds = uploadResult.payload.map(a => a.id);
      } else {
        return; // Upload failed, don't create report
      }
    }

    const result = await dispatch(
      createReportThunk({
        title,
        description,
        categoryId,
        visibility,
        locationAddress: locationAddress || undefined,
        attachmentIds: attachmentIds.length > 0 ? attachmentIds : undefined,
      })
    );

    if (createReportThunk.fulfilled.match(result)) {
      navigate('/citizen/my-reports');
    }
  };

  const isSubmitting = loadingCreate || uploadingFiles;

  return (
    <div className="page space-y-5">
      <div className="page-header">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Create report
          </h2>
          <p className="page-subtitle">
            Describe the problem you want to report.
          </p>
        </div>
        <Button asChild variant="secondary" size="sm">
          <Link to="/citizen/my-reports">Cancel</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-5 text-sm">
            <div className="space-y-1.5">
              <label
                className="text-xs font-medium text-slate-700"
                htmlFor="title"
              >
                Title
              </label>
              <Input
                id="title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Short summary of the issue"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <label
                className="text-xs font-medium text-slate-700"
                htmlFor="description"
              >
                Description
              </label>
              <Textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={5}
                placeholder="Explain what is happening, since when, and any important details."
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  className="text-xs font-medium text-slate-700"
                  htmlFor="category"
                >
                  Category
                </label>
                <Select
                  value={categoryId}
                  onValueChange={val => setCategoryId(val)}
                  disabled={isSubmitting || categoriesLoading}
                  required
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder={categoriesLoading ? 'Loading...' : 'Select category'} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label
                  className="text-xs font-medium text-slate-700"
                  htmlFor="visibility"
                >
                  Visibility
                </label>
                <Select
                  value={visibility}
                  onValueChange={val => setVisibility(val as ReportVisibility)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="visibility">
                    <SelectValue placeholder="Select visibility" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="anonim">Anonymous</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Location Input */}
            <div className="space-y-1.5">
              <label
                className="text-xs font-medium text-slate-700"
                htmlFor="location"
              >
                <MapPin className="inline w-3.5 h-3.5 mr-1" />
                Location (optional)
              </label>
              <Input
                id="location"
                value={locationAddress}
                onChange={e => setLocationAddress(e.target.value)}
                placeholder="Enter the address or location of the issue"
                disabled={isSubmitting}
              />
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700">
                <Paperclip className="inline w-3.5 h-3.5 mr-1" />
                Attachments (optional, max 5 files)
              </label>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={isSubmitting || selectedFiles.length >= 5}
              />

              <div className="flex flex-wrap gap-2">
                {selectedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2 text-xs"
                  >
                    <span className="truncate max-w-[150px]">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-slate-500 hover:text-red-500"
                      disabled={isSubmitting}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {selectedFiles.length < 5 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isSubmitting}
                  >
                    <Paperclip className="w-4 h-4 mr-1" />
                    Add files
                  </Button>
                )}
              </div>

              <p className="text-xs text-slate-500">
                Supported: Images and videos
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button asChild variant="secondary" size="sm" type="button">
                <Link to="/citizen/my-reports">Cancel</Link>
              </Button>
              <Button type="submit" size="sm" disabled={isSubmitting || !categoryId}>
                {isSubmitting ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    {uploadingFiles ? 'Uploading files...' : 'Submitting...'}
                  </>
                ) : (
                  'Submit report'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
