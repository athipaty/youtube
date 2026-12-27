import re
s=open('tex.py').read().split('CE,CN=')[0]
s=s.replace("def get(sq):","def get(q):\n    sq,i=q").replace("S2B_47Q{sq}_20261214_0_L2A","{i}").replace("/{i}/TCI","/{i}/TCI")
a=s.index("for b,a in");s=s[:a]+"""
L=[('NA','S2A_47QNA_20261211_0_L2A'),('PA','S2A_47QPA_20261211_1_L2A'),('PA','S2B_47QPA_20261214_1_L2A'),('NA','S2B_47QNA_20261214_1_L2A'),('NA','S2B_47QNA_20261214_0_L2A'),('PA','S2B_47QPA_20261214_0_L2A'),('NC','S2B_47QNC_20261214_0_L2A'),('PC','S2B_47QPC_20261214_0_L2A'),('PB','S2B_47QPB_20261214_0_L2A'),('NB','S2B_47QNB_20261214_0_L2A')]
"""+s[a:].replace("['NA','PA','NC','PC','PB','NB']","L")
exec(s)
