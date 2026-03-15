import numpy as np
import pandas as pd

np.random.seed(42)
N = 3276

def gen(mean, std, low, high, n):
    return np.clip(np.random.normal(mean, std, n), low, high)

ph           = gen(7.08, 1.59, 0.0, 14.0, N)
hardness     = gen(196.4, 32.9, 47.4, 323.1, N)
solids       = gen(22014, 8768, 320, 61227, N)
chloramines  = gen(7.12, 1.58, 0.35, 13.13, N)
sulfate      = gen(333.8, 41.4, 129.0, 481.0, N)
conductivity = gen(426.2, 80.8, 181.5, 753.3, N)
organic_c    = gen(14.3, 3.31, 2.2, 28.3, N)
trihal       = gen(66.4, 16.2, 0.74, 124.0, N)
turbidity    = gen(3.97, 0.78, 1.45, 6.99, N)

score = (
    -0.5 * np.abs(ph - 7.0)
    - 0.001 * (solids - 15000)
    + 0.3 * chloramines
    - 0.01 * trihal
    - 0.5 * turbidity
    + np.random.normal(0, 0.8, N)
)
potability = (score > np.percentile(score, 61)).astype(int)

df = pd.DataFrame({
    'ph': ph, 'Hardness': hardness, 'Solids': solids,
    'Chloramines': chloramines, 'Sulfate': sulfate,
    'Conductivity': conductivity, 'Organic_carbon': organic_c,
    'Trihalomethanes': trihal, 'Turbidity': turbidity,
    'Potability': potability
})

for col in ['ph', 'Sulfate', 'Trihalomethanes']:
    mask = np.random.rand(N) < 0.10
    df.loc[mask, col] = np.nan

df.to_csv('data/Drinking_water.csv', index=False)
print(f"Dataset: {df.shape[0]} rows, Potable: {potability.mean():.1%}")
