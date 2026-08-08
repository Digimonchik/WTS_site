import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { MailService } from "../../services/MailService";

export type MailFormData = {
  courseName: string;
  name: string;
  email: string;
  message: string;
  phone: string;
};

type MailState = {
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: MailState = {
  status: "idle",
  error: null,
};

// Заменяет MailStore из store/mailStorage.jsx. У того стора не было
// собственного состояния — только метод-обёртка над MailService,
// а результат отправки нигде не отслеживался.
export const sendMail = createAsyncThunk<
  void,
  MailFormData,
  { rejectValue: string }
>("mail/send", async (formData, { rejectWithValue }) => {
  try {
    await MailService.sendMail(formData);
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося надіслати заявку";
    return rejectWithValue(message);
  }
});

const mailSlice = createSlice({
  name: "mail",
  initialState,
  reducers: {
    resetMailStatus(state) {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMail.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sendMail.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(sendMail.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Не вдалося надіслати заявку";
      });
  },
});

export const { resetMailStatus } = mailSlice.actions;
export default mailSlice.reducer;
