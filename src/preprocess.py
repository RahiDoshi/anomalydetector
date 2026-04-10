import pandas as pd

def perform_preprocessing():
    print("Loading dataset...")
    # 1. Load dataset from data/paysim.csv
    # Read the original data without modifying the source file
    df = pd.read_csv('data/paysim.csv')

    print("Dropping missing values...")
    # 2. Drop missing values
    # dropna() removes any rows that contain missing (NaN) values
    df.dropna(inplace=True)

    print("Converting type column to numeric encoding...")
    # 3. Convert transaction 'type' column to numeric encoding
    # We use pandas astype('category').cat.codes to convert string categories to numbers (0, 1, 2, ...).
    # This creates a numeric representation required by machine learning algorithms.
    df['type'] = df['type'].astype('category').cat.codes

    print("Ensuring numeric columns are correct...")
    # 4. Ensure numeric columns are correct
    # Convert 'amount', 'oldbalanceOrg', 'newbalanceOrig', 'oldbalanceDest', 'newbalanceDest' to numeric.
    # We use pd.to_numeric with errors='coerce' to safely convert and handle any bad data by making it NaN (which we drop).
    numeric_cols = ['amount', 'oldbalanceOrg', 'newbalanceOrig', 'oldbalanceDest', 'newbalanceDest']
    for col in numeric_cols:
        df[col] = pd.to_numeric(df[col], errors='coerce')
    
    # Drop any new NaN values that may have resulted from forced numeric conversion
    df.dropna(subset=numeric_cols, inplace=True)

    new_shape = df.shape
    print(f"Cleaned dataset shape: {new_shape}")

    print("Saving cleaned dataset...")
    # 5. Save cleaned dataset to data/paysim_cleaned.csv
    # index=False prevents pandas from writing row indices to the CSV
    df.to_csv('data/paysim_cleaned.csv', index=False)

    print("Appending to logs...")
    # 6. Append explanation to logs/steps_log.txt
    # We define the plain-language explanation of our preprocessing steps
    log_content = f"""

### Preprocessing Actions
* What preprocessing is: Preprocessing is the step where we prepare our raw data and transform it into a format that a machine learning model can easily understand and learn from.
* Why cleaning is needed: Raw data often contains errors, missing values, or formats that break models. Cleaning ensures high data quality and reliable predictions.
* Why encoding type is needed: Machine learning algorithms rely on mathematical calculations. They cannot understand text like "PAYMENT" or "TRANSFER", so we encode these text categories into numbers (e.g., 0, 1, 2).
* What changes were made: 
  1. Loaded the dataset.
  2. Removed rows with missing (blank) values to prevent calculation errors.
  3. Encoded the text-based 'type' column into a numeric column.
  4. Explicitly forced the 'amount' and balance-related columns into numeric formats.
  5. Saved this cleaned data exclusively into a new file without tampering with the original dataset.
* New dataset shape: The dataset now has {new_shape[0]} rows and {new_shape[1]} columns.
"""
    # Open the log file in append mode ('a') so we don't overwrite previous logs
    with open('logs/steps_log.txt', 'a') as f:
        f.write(log_content)

    print("Preprocessing completed successfully.")

if __name__ == "__main__":
    perform_preprocessing()
