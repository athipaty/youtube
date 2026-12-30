import socket,fcntl,struct
s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM);fcntl.ioctl(s,0x8914,struct.pack('16sH14x',b'lo',0x49))
