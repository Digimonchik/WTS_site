import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { UserService } from "../../services/UserService";

// Баланс приходит числом с сервера, но Cabinet кладёт сюда строку из
// prompt(). Тип отражает то, что происходит на самом деле, а не то,
// как хотелось бы — привести к number можно отдельным шагом.
type Balance = number | string | null;

type BalanceState = {
  balance: Balance;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: BalanceState = {
  balance: null,
  status: "idle",
  error: null,
};

// Заменяет BalanceStore из store/balanceStorage.jsx.
export const fetchBalance = createAsyncThunk<
  Balance,
  string | number,
  { rejectValue: string }
>("balance/fetch", async (userId, { rejectWithValue }) => {
  try {
    const response = await UserService.getBalance(userId);
    // getBalance отдаёт баланс телом ответа, без обёртки — так было
    // в BalanceStore.getBalance.
    return response?.data ?? null;
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося отримати баланс";
    return rejectWithValue(message);
  }
});

export const updateBalance = createAsyncThunk<
  Balance,
  { id: string | number; balance: Balance },
  { rejectValue: string }
>("balance/update", async ({ id, balance }, { rejectWithValue }) => {
  try {
    const response = await UserService.updateBalance(id, balance);
    // А updateBalance — уже в поле balance. Асимметрия унаследована от API.
    return response?.data?.balance ?? null;
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося оновити баланс";
    return rejectWithValue(message);
  }
});

const balanceSlice = createSlice({
  name: "balance",
  initialState,
  reducers: {
    setBalance(state, action: PayloadAction<Balance>) {
      state.balance = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBalance.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.balance = action.payload;
      })
      .addCase(fetchBalance.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Не вдалося отримати баланс";
      })
      .addCase(updateBalance.fulfilled, (state, action) => {
        state.balance = action.payload;
      })
      .addCase(updateBalance.rejected, (state, action) => {
        state.error = action.payload ?? "Не вдалося оновити баланс";
      });
  },
});

export const { setBalance } = balanceSlice.actions;
export default balanceSlice.reducer;
