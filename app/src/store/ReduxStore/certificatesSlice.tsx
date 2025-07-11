import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from './api';
import { AnyCnameRecord } from 'dns';

// Определение типа для сертификата
export type Certificate = {
  name: string;
  bearer: string;
  id: string | number;
  seria: string;
  number: string;
  date: string;
  description: string;
};

// Определение типа состояния
type CertificatesState = {
  certificates: Certificate[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null
};

// Начальное состояние
const initialState: CertificatesState = {
  certificates: [],
  status: 'idle',
  error: null,
};

// Получение всех сертификатов
export const fetchCertificates = createAsyncThunk<
  Certificate[], // Тип возвращаемого значения
  void, // Тип аргумента (в данном случае отсутствует)
  { rejectValue: string } // Тип значения при отклонении
>(
  'certificates/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/certificates/getall');
      return response.data; // Предполагается, что response.data — это массив сертификатов
    } catch (error) {
      return rejectWithValue('Ошибка при получении сертификатов');
    }
  }
);

// Добавление сертификата
export const addCertificate = createAsyncThunk<
  Certificate, // Тип возвращаемого значения
  Certificate, // Тип аргумента
  { rejectValue: any } // Тип значения при отклонении
>(
  'certificates/add',
  async (newCertificate, { rejectWithValue }) => {
    try {
      const responce = await api.post('/certificates/add', newCertificate);
      return { ...newCertificate, id: responce.data };

    } catch (error) {

      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof error.response === 'object' &&
        'data' in error.response &&
        error.response.data &&
        typeof error.response.data === 'object' &&
        'error' in error.response.data
      ) {
        // @ts-ignore
        return rejectWithValue(error.response.data.error || 'Неизвестная ошибка');
      }
      return rejectWithValue('Неизвестная ошибка');
    }
  }
);

// Обновление сертификата
export const updateCertificate = createAsyncThunk<
  Certificate, // Тип возвращаемого значения
  Certificate, // Тип аргумента
  { rejectValue: any } // Тип значения при отклонении
>(
  'certificates/update',
  async (certificate, { rejectWithValue }) => {
    try {
      const response = await api.post(`/certificates/update`, certificate);
      return response.data; // Обновленный сертификат
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Удаление сертификата
export const deleteCertificate = createAsyncThunk<
  string | number, // Тип возвращаемого значения (ID удаленного сертификата)
  string | number, // Тип аргумента (ID сертификата для удаления)
  { rejectValue: string } // Тип значения при отклонении
>(
  'certificates/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/certificates/${id}`);
      return id; // Возвращаем ID для удаления из состояния
    } catch (error) {
      return rejectWithValue('Ошибка при удалении сертификата');
    }
  }
);

// Создание среза
const certificatesSlice = createSlice({
  name: 'certificates',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCertificates.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCertificates.fulfilled, (state, action: PayloadAction<Certificate[]>) => {
        state.status = 'succeeded';
        state.certificates = action.payload;
      })
      .addCase(fetchCertificates.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Неизвестная ошибка';

      })
      .addCase(addCertificate.fulfilled, (state, action: PayloadAction<Certificate>) => {
        state.status = 'succeeded';
        state.certificates.push(action.payload);
      })
      .addCase(addCertificate.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Неизвестная ошибка';
      })
      .addCase(updateCertificate.fulfilled, (state, action: PayloadAction<Certificate>) => {
        const index = state.certificates.findIndex(
          (certificate) => certificate.id === action.payload.id
        );
        if (index !== -1) {
          state.certificates[index] = action.payload;
        }
        state.status = 'succeeded';
      })
      .addCase(updateCertificate.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Неизвестная ошибка';
      })
      .addCase(deleteCertificate.fulfilled, (state, action: PayloadAction<string | number>) => {
        state.certificates = state.certificates.filter(
          (certificate) => certificate.id !== action.payload
        );
        state.status = 'succeeded';
      })
      .addCase(deleteCertificate.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Неизвестная ошибка';
      });
  },
});

export default certificatesSlice.reducer;
