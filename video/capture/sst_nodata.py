# Placeholder climatology (all "no data") so that the "at this time" SST layer draws; it only feeds the text under the cursor.
import sys; sys.path.insert(0,"/home/user/south-atlantic-cyclone-catalogue/src")
import numpy as np, json, inspect, os
from sacatalogue.era5 import encoding as e
print([n for n in dir(e) if not n.startswith("_")]); print(inspect.getsource(e)[:2500])
