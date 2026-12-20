import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  deleteApiReportsByIdUpvote,
  getApiReports,
  getApiReportsById,
  patchApiReportsById,
  postApiReports,
  postApiReportsByIdEscalate,
  postApiReportsByIdUpvote,
} from '../../sdk/report/sdk.gen';
import type {
  GetApiReportsResponse,
  GetApiReportsByIdResponse,
  PaginationMeta,
  PatchApiReportsByIdResponse,
  PostApiReportsResponse,
  Report,
  ReportWithAttachments,
} from '../../sdk/report/types.gen';
import { safeApiCall } from '../lib/api';

export type ReportVisibility = 'public' | 'private' | 'anonim';
export type ReportPriority = 'low' | 'normal' | 'high' | 'critical';
export type ReportStatus = 'submitted' | 'in_progress' | 'resolved' | 'rejected';

interface ReportsState {
  reports: Report[];
  myReports: Report[];
  currentReport: ReportWithAttachments | null;
  loading: boolean;
  loadingCreate: boolean;
  loadingDetail: boolean;
  loadingUpdate: boolean;
  error: string | null;
  pagination: PaginationMeta | null;
}

const initialState: ReportsState = {
  reports: [],
  myReports: [],
  currentReport: null,
  loading: false,
  loadingCreate: false,
  loadingDetail: false,
  loadingUpdate: false,
  error: null,
  pagination: null,
};

interface FetchReportsParams {
  status?: ReportStatus;
  categoryId?: string;
  visibility?: ReportVisibility;
  page?: number;
  limit?: number;
}

interface FetchMyReportsParams {
  reporterId: string;
  page?: number;
  limit?: number;
}

interface CreateReportPayload {
  title: string;
  description: string;
  categoryId: string;
  visibility?: ReportVisibility;
  locationLat?: string;
  locationLng?: string;
  locationAddress?: string;
  attachmentIds?: string[];
}

// Fetch public reports
export const fetchReportsThunk = createAsyncThunk(
  'reports/fetchReports',
  async (params: FetchReportsParams = {}, { rejectWithValue }) => {
    const data = await safeApiCall<GetApiReportsResponse>(
      getApiReports({
        query: {
          status: params.status,
          categoryId: params.categoryId,
          visibility: params.visibility || 'public',
          page: params.page,
          limit: params.limit,
        },
      }),
      { silent: true }
    );

    if (!data) {
      return rejectWithValue('Failed to fetch reports');
    }

    return { reports: data.data, meta: data.meta };
  }
);

// Fetch user's own reports
export const fetchMyReportsThunk = createAsyncThunk(
  'reports/fetchMyReports',
  async (params: FetchMyReportsParams, { rejectWithValue }) => {
    const data = await safeApiCall<GetApiReportsResponse>(
      getApiReports({
        query: {
          reporterId: params.reporterId,
          page: params.page,
          limit: params.limit,
        },
      }),
      { silent: true }
    );

    if (!data) {
      return rejectWithValue('Failed to fetch your reports');
    }

    return { reports: data.data, meta: data.meta };
  }
);

// Fetch single report by ID
export const fetchReportByIdThunk = createAsyncThunk(
  'reports/fetchReportById',
  async (id: string, { rejectWithValue }) => {
    const data = await safeApiCall<GetApiReportsByIdResponse>(
      getApiReportsById({ path: { id } }),
      { silent: true }
    );

    if (!data || !data.data) {
      return rejectWithValue('Failed to fetch report details');
    }

    return data.data;
  }
);

// Create a new report
export const createReportThunk = createAsyncThunk(
  'reports/createReport',
  async (payload: CreateReportPayload, { rejectWithValue }) => {
    const data = await safeApiCall<PostApiReportsResponse>(
      postApiReports({
        body: {
          title: payload.title,
          description: payload.description,
          categoryId: payload.categoryId,
          visibility: payload.visibility,
          locationLat: payload.locationLat,
          locationLng: payload.locationLng,
          locationAddress: payload.locationAddress,
          attachmentIds: payload.attachmentIds,
        },
      }),
      { successMessage: 'Report created successfully!' }
    );

    if (!data || !data.data) {
      return rejectWithValue('Failed to create report');
    }

    return data.data;
  }
);

// Upvote a report
export const upvoteReportThunk = createAsyncThunk(
  'reports/upvoteReport',
  async (id: string, { rejectWithValue }) => {
    const data = await safeApiCall(
      postApiReportsByIdUpvote({ path: { id } }),
      { successMessage: 'Report upvoted!' }
    );

    if (!data) {
      return rejectWithValue('Failed to upvote report');
    }

    return id;
  }
);

// Remove upvote from a report
export const removeUpvoteThunk = createAsyncThunk(
  'reports/removeUpvote',
  async (id: string, { rejectWithValue }) => {
    const data = await safeApiCall(
      deleteApiReportsByIdUpvote({ path: { id } }),
      { successMessage: 'Upvote removed' }
    );

    if (!data) {
      return rejectWithValue('Failed to remove upvote');
    }

    return id;
  }
);

interface UpdateReportPayload {
  id: string;
  status?: ReportStatus;
  priority?: ReportPriority;
  reportActionComment?: string;
}

// Update report status/priority/comment (officer/admin)
export const updateReportThunk = createAsyncThunk(
  'reports/updateReport',
  async (payload: UpdateReportPayload, { rejectWithValue }) => {
    const data = await safeApiCall<PatchApiReportsByIdResponse>(
      patchApiReportsById({
        path: { id: payload.id },
        body: {
          status: payload.status,
          priority: payload.priority,
          reportActionComment: payload.reportActionComment,
        },
      }),
      { successMessage: 'Report updated successfully!' }
    );

    if (!data || !data.data) {
      return rejectWithValue('Failed to update report');
    }

    return data.data;
  }
);

interface EscalateReportPayload {
  id: string;
  reason: string;
}

// Escalate report to critical priority
export const escalateReportThunk = createAsyncThunk(
  'reports/escalateReport',
  async (payload: EscalateReportPayload, { rejectWithValue }) => {
    const data = await safeApiCall(
      postApiReportsByIdEscalate({
        path: { id: payload.id },
        body: { reason: payload.reason },
      }),
      { successMessage: 'Report escalated to critical priority!' }
    );

    if (!data) {
      return rejectWithValue('Failed to escalate report');
    }

    return payload.id;
  }
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearCurrentReport(state) {
      state.currentReport = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      // Fetch reports
      .addCase(fetchReportsThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReportsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.reports = action.payload.reports;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchReportsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Failed to fetch reports';
      })
      // Fetch my reports
      .addCase(fetchMyReportsThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyReportsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.myReports = action.payload.reports;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchMyReportsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Failed to fetch your reports';
      })
      // Fetch report by ID
      .addCase(fetchReportByIdThunk.pending, state => {
        state.loadingDetail = true;
        state.error = null;
      })
      .addCase(fetchReportByIdThunk.fulfilled, (state, action) => {
        state.loadingDetail = false;
        state.currentReport = action.payload;
      })
      .addCase(fetchReportByIdThunk.rejected, (state, action) => {
        state.loadingDetail = false;
        state.error = (action.payload as string) || 'Failed to fetch report';
      })
      // Create report
      .addCase(createReportThunk.pending, state => {
        state.loadingCreate = true;
        state.error = null;
      })
      .addCase(createReportThunk.fulfilled, (state, action) => {
        state.loadingCreate = false;
        // Add to myReports if it exists
        state.myReports.unshift(action.payload as unknown as Report);
      })
      .addCase(createReportThunk.rejected, (state, action) => {
        state.loadingCreate = false;
        state.error = (action.payload as string) || 'Failed to create report';
      })
      // Upvote
      .addCase(upvoteReportThunk.fulfilled, (state, action) => {
        // Update upvote count in current report if viewing it
        if (state.currentReport && state.currentReport.id === action.payload) {
          state.currentReport.upvoteCount += 1;
        }
        // Update in lists
        const reportInList = state.reports.find(r => r.id === action.payload);
        if (reportInList) {
          reportInList.upvoteCount += 1;
        }
      })
      // Remove upvote
      .addCase(removeUpvoteThunk.fulfilled, (state, action) => {
        if (state.currentReport && state.currentReport.id === action.payload) {
          state.currentReport.upvoteCount = Math.max(0, state.currentReport.upvoteCount - 1);
        }
        const reportInList = state.reports.find(r => r.id === action.payload);
        if (reportInList) {
          reportInList.upvoteCount = Math.max(0, reportInList.upvoteCount - 1);
        }
      })
      // Update report
      .addCase(updateReportThunk.pending, state => {
        state.loadingUpdate = true;
        state.error = null;
      })
      .addCase(updateReportThunk.fulfilled, (state, action) => {
        state.loadingUpdate = false;
        // Update in reports list
        const idx = state.reports.findIndex(r => r.id === action.payload.id);
        if (idx !== -1) {
          state.reports[idx] = action.payload as unknown as Report;
        }
        // Update current report if viewing it
        if (state.currentReport && state.currentReport.id === action.payload.id) {
          state.currentReport = action.payload;
        }
      })
      .addCase(updateReportThunk.rejected, (state, action) => {
        state.loadingUpdate = false;
        state.error = (action.payload as string) || 'Failed to update report';
      })
      // Escalate report
      .addCase(escalateReportThunk.pending, state => {
        state.loadingUpdate = true;
        state.error = null;
      })
      .addCase(escalateReportThunk.fulfilled, (state, action) => {
        state.loadingUpdate = false;
        // Update priority to critical in lists
        const report = state.reports.find(r => r.id === action.payload);
        if (report) {
          report.priority = 'critical';
        }
        if (state.currentReport && state.currentReport.id === action.payload) {
          state.currentReport.priority = 'critical';
        }
      })
      .addCase(escalateReportThunk.rejected, (state, action) => {
        state.loadingUpdate = false;
        state.error = (action.payload as string) || 'Failed to escalate report';
      });
  },
});

export const { clearCurrentReport, clearError } = reportsSlice.actions;
export default reportsSlice.reducer;
