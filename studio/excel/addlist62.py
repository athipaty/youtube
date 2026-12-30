import json,sys
p='vb/list.json';L=[x for x in json.load(open(p)) if x['id']!='excelsumif']
D="""รวมยอดหรือนับเฉพาะคนที่ต้องการด้วย SUMIF กับ COUNTIF แก้ลากสูตรแล้วยอดผิด กดตามได้เลย

สูตรในคลิป (คัดลอกไปใช้ได้ คนขาย A2:A9 สินค้า B2:B9 ยอด C2:C9 ชื่อที่หาอยู่ช่อง E2)

นับว่าขายกี่ครั้ง
=COUNTIF($A$2:$A$9,E2)

รวมยอดของคนนั้น
=SUMIF($A$2:$A$9,E2,$C$2:$C$9)

รวมยอดเมื่อมี 2 ข้อ เช่น เฉพาะฝน และเฉพาะกาแฟ
=SUMIFS(C2:C9,A2:A9,"ฝน",B2:B9,"กาแฟ")

นับเฉพาะยอดที่ถึง 500
=COUNTIF(C2:C9,CHAR(62)&"=500")
YouTube ไม่ให้พิมพ์เครื่องหมายมากกว่าในช่องนี้ จึงใช้ CHAR(62) แทน ได้ผลเหมือนสูตรในคลิป

จุดที่พลาดกันบ่อย
- ลากสูตรลงมาแล้วยอดผิด เพราะช่องที่คลุมไว้เลื่อนตาม ให้คลุมช่องในสูตรแล้วกด F4 จนมีเครื่องหมาย $ ครบ (โน้ตบุ๊กบางรุ่นกด Fn + F4)
- ช่องที่หากับช่องที่รวมต้องเริ่มแถวเดียวกันและยาวเท่ากัน
- SUMIF ใส่ช่องที่จะรวมไว้ท้ายสุด แต่ SUMIFS ใส่ไว้หน้าสุด
- ได้ 0 ทั้งที่มีข้อมูล ลองดูว่าชื่อมีเว้นวรรคเกินมาไหม หรือตัวเลขถูกเก็บเป็นข้อความ
- ถ้าใส่ลูกน้ำแล้ว Excel แจ้งว่าสูตรผิด เครื่องอาจตั้งให้ใช้ ; แทน ,

ภาพหน้าจอในคลิปวาดขึ้นใหม่ให้ใกล้เคียง Excel บน Windows เมนูแต่ละเวอร์ชันอาจต่างกันเล็กน้อย

ติดตรงไหน คอมเมนต์ไว้ได้เลย

#Excel #SUMIF #COUNTIF"""
v={'id':'excelsumif','name':'SUMIF กับ COUNTIF','length':sys.argv[1],'file':'excelsumif.mp4','thumb':'excelsumif.jpg','wide':True,'title':'SUMIF กับ COUNTIF รวมเฉพาะที่ต้องการ แก้ลากสูตรแล้วยอดผิด','description':D,'tags':['sumif','countif','sumifs','sumif excel','countif excel','excel รวมตามเงื่อนไข','excel','สอน excel'],'product':{'id':'numpad','name':'แป้นตัวเลข USB สำหรับโน้ตบุ๊ก'}}
assert not set('<>')&set(D+v['title']) and len(D.encode())<5000,len(D.encode())
L.insert(0,v);json.dump(L,open(p,'w'),ensure_ascii=False,indent=1);print(len(D.encode()),len(v['title']),[x['id'] for x in L][:3])
