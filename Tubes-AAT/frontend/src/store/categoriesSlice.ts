import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getApiCategories } from '../../sdk/department/sdk.gen';
import type { CategoryList, GetApiCategoriesResponse } from '../../sdk/department/types.gen';
import { safeApiCall } from '../lib/api';

interface CategoriesState {
  categories: CategoryList[];
  loading: boolean;
  error: string | null;
}

const initialState: CategoriesState = {
  categories: [],
  loading: false,
  error: null,
};

export const fetchCategoriesThunk = createAsyncThunk(
  'categories/fetchCategories',
  async (_, { rejectWithValue }) => {
    const data = await safeApiCall<GetApiCategoriesResponse>(
      getApiCategories({ query: { isActive: 'true' } }),
      { silent: true }
    );

    if (!data || !data.data) {
      return rejectWithValue('Failed to fetch categories');
    }

    return data.data;
  }
);

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchCategoriesThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoriesThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategoriesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Failed to fetch categories';
      });
  },
});

export default categoriesSlice.reducer;
