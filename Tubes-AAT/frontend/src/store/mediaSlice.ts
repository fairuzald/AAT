import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  getApiMediaAttachmentsId,
  postApiMediaUploadMultiple,
} from '../../sdk/media/sdk.gen';
import type {
  Attachment,
  GetApiMediaAttachmentsIdResponse,
  PostApiMediaUploadMultipleResponse,
} from '../../sdk/media/types.gen';
import { safeApiCall } from '../lib/api';

interface MediaState {
  attachments: Attachment[];
  viewAttachments: Attachment[];
  uploadingFiles: boolean;
  loadingAttachments: boolean;
  error: string | null;
}

const initialState: MediaState = {
  attachments: [],
  viewAttachments: [],
  uploadingFiles: false,
  loadingAttachments: false,
  error: null,
};

// Upload multiple files
export const uploadFilesThunk = createAsyncThunk(
  'media/uploadFiles',
  async (files: File[], { rejectWithValue }) => {
    if (files.length === 0) {
      return [];
    }

    if (files.length > 5) {
      return rejectWithValue('Maximum 5 files allowed');
    }

    const data = await safeApiCall<PostApiMediaUploadMultipleResponse>(
      postApiMediaUploadMultiple({
        body: {
          files: files,
        },
      }),
      { successMessage: 'Files uploaded successfully!' }
    );

    if (!data || !data.data) {
      return rejectWithValue('Failed to upload files');
    }

    return data.data.attachments;
  }
);

// Fetch attachments by IDs
export const fetchAttachmentsThunk = createAsyncThunk(
  'media/fetchAttachments',
  async (attachmentIds: string[], { rejectWithValue }) => {
    if (attachmentIds.length === 0) {
      return [];
    }

    try {
      const results = await Promise.all(
        attachmentIds.map(async id => {
          const data = await safeApiCall<GetApiMediaAttachmentsIdResponse>(
            getApiMediaAttachmentsId({ path: { id } }),
            { silent: true }
          );
          return data?.data;
        })
      );

      return results.filter((a): a is Attachment => a !== undefined && a !== null);
    } catch {
      return rejectWithValue('Failed to fetch attachments');
    }
  }
);

const mediaSlice = createSlice({
  name: 'media',
  initialState,
  reducers: {
    clearAttachments(state) {
      state.attachments = [];
    },
    clearViewAttachments(state) {
      state.viewAttachments = [];
    },
    clearMediaError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(uploadFilesThunk.pending, state => {
        state.uploadingFiles = true;
        state.error = null;
      })
      .addCase(uploadFilesThunk.fulfilled, (state, action) => {
        state.uploadingFiles = false;
        state.attachments = action.payload;
      })
      .addCase(uploadFilesThunk.rejected, (state, action) => {
        state.uploadingFiles = false;
        state.error = (action.payload as string) || 'Failed to upload files';
      })
      // Fetch attachments
      .addCase(fetchAttachmentsThunk.pending, state => {
        state.loadingAttachments = true;
        state.error = null;
      })
      .addCase(fetchAttachmentsThunk.fulfilled, (state, action) => {
        state.loadingAttachments = false;
        state.viewAttachments = action.payload;
      })
      .addCase(fetchAttachmentsThunk.rejected, (state, action) => {
        state.loadingAttachments = false;
        state.error = (action.payload as string) || 'Failed to fetch attachments';
      });
  },
});

export const { clearAttachments, clearViewAttachments, clearMediaError } = mediaSlice.actions;
export default mediaSlice.reducer;
