import pandas as pd

# Load dataset from data/paysim.csv
# This reads the CSV file into a pandas DataFrame object from the correct relative path
df = pd.read_csv('data/paysim.csv')

# Print the shape of the DataFrame
# df.shape returns a tuple representing the dimensionality of the DataFrame (rows, columns)
print("Shape:", df.shape)

# Print the column names of the DataFrame
# df.columns.tolist() extracts the column labels and converts them into a list
print("Column names:", df.columns.tolist())

# Print the first 5 rows of the DataFrame
# df.head() returns the first 5 rows of the dataset for quick inspection
print("First 5 rows:")
print(df.head())
