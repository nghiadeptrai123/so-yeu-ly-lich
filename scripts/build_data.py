import sys
if hasattr(sys.stdout,'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
import json,re,math,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=R+'/research/'; O=R+'/game/data/'
os.makedirs(O,exist_ok=True)
L=lambda f: json.load(open(D+f,encoding='utf-8'))
soc,jobs,sch,st,st2,law,law2=[L(f+'.json') for f in ['society','jobs','schools','state','state2','law','law2']]
com=L('communes.json'); extra=L('extra.json')
def pn(s):
    if not s: return None
    s=s.strip()
    if s in('TP.HCM','TP. Hồ Chí Minh','Hồ Chí Minh','TP.Hồ Chí Minh','Thành phố Hồ Chí Minh'): return 'TP. Hồ Chí Minh'
    return re.sub(r'^(TP\.|Thành phố|Tỉnh)\s*','',s)
# provinces
REG={'Đồng bằng sông Hồng':('N',6.7e6),'Trung du và miền núi phía Bắc':('N',4.3e6),'Bắc Trung Bộ':('C',4.9e6),'Duyên hải Nam Trung Bộ và Tây Nguyên':('C',4.9e6),'Đông Nam Bộ':('S',7.2e6),'Đồng bằng sông Cửu Long':('S',5.0e6)}
FLAT={'Hà Nội':60,'TP. Hồ Chí Minh':60,'Đà Nẵng':50,'Hải Phòng':38,'Bắc Ninh':34,'Đồng Nai':36,'Quảng Ninh':34,'Khánh Hòa':38,'Hưng Yên':36,'Cần Thơ':30,'Huế':26}
PR=extra['property']; FLAT.update(PR['flat_avg'])
# khu vuc trong tinh: [vi, en, quan huyen, gia can ho, gia nha, can ho la uoc tinh, nha la uoc tinh, loai khu], dong/m2
# khu them: ven bien, nghi duong nui, cong nghiep, nong thon. Luon noi vao cuoi vi ban luu nho khu theo so thu tu
def more(n,f,h):
    X=PR['extra_zones']; out=[]
    for c in 'btir':
        x=X[c]
        if c!='r' and n not in x['at']: continue
        v=x.get('abs',{}).get(n) or [round(f*x['k'][0]),max(1,round(h*x['k'][1]))]
        out.append([x['vi'],x['en'],x['at'].get(n,''),v[0]*1e6,v[1]*1e6,1,1,c])
    return out
def zones(n):
    if n in PR['zones']:
        return [[z['vi'],z['en'],', '.join(z['house']),z['flat']*1e6,round(sum(z['house'].values())/len(z['house']))*1e6,z['flat_est'],0,'cnvo'[i]] for i,z in enumerate(PR['zones'][n])]+more(n,0,0)
    f=FLAT.get(n,22); h=PR['house_avg'].get(n,1.4*f); k=PR['other_k']
    return [[a,b,'',round(f*k['flat'][i])*1e6,round(h*k['house'][i])*1e6,1,1,'co'[i]] for i,(a,b) in enumerate([('Trung tâm','Centre'),('Vùng ven','Outskirts')])]+more(n,f,h)
prov=[]
# income per person: survey figure where one was published; in two regions the rest share what is left of the regional average
INC={pn(p['name_vi']):p.get('income_per_capita_month_vnd') for p in soc['provinces']}; INC.update(extra['prov_income'])
for reg,mean in extra['region_income'].items():
    ps=[p for p in soc['provinces'] if p['region']==reg]; kn=[p for p in ps if INC[pn(p['name_vi'])]]; un=[p for p in ps if p not in kn]
    left=(mean*sum(p['population'] for p in ps)-sum(INC[pn(p['name_vi'])]*p['population'] for p in kn))/sum(p['population'] for p in un)
    REG[reg]=(REG[reg][0],round(left,-5)); print('income left for the rest of a region',round(left))
for p in soc['provinces']:
    n=pn(p['name_vi']); r,inc=REG[p['region']]; big=n in('Hà Nội','TP. Hồ Chí Minh'); city=bool(p['central_city'])
    prov.append(dict(vi=n,en=p['name_en'],pop=p['population'],reg=r,city=city,big=big,zone=p['wage_zone'],inc=INC[n] or inc,incE=0 if INC[n] else 1,
      cv=p['color_vi'],ce=p['color_en'],flat=FLAT.get(n,22)*1e6,z=zones(n),rent1=3.5e6 if big else 2.2e6 if city else 1.5e6,rent2=9e6 if big else 5.5e6 if city else 3.5e6,com=com['Hồ Chí Minh' if big and n!='Hà Nội' else n]))
ix={p['vi']:i for i,p in enumerate(prov)}
def P(s):
    n=pn(s)
    if n not in ix: raise SystemExit('prov? '+repr(s))
    return ix[n]
# Decree 179/2026: which of the 15 groups a major belongs to. By MOET code when there is one, otherwise by name (estimate)
STF=('it','electronics','engineering','science','construction')
STN=[(r'^Công nghệ kỹ thuật|quản lý (dự án )?xây dựng|kinh tế xây dựng|xây dựng và quản lý|thông tin quản lý|thực phẩm|tích hợp$|nhân sinh|môi trường$|kinh tế và kinh doanh',None),(r'bán dẫn|vi mạch|vi điện tử','75202'),(r'công nghệ sinh học|sinh học ứng dụng|kỹ thuật sinh học','74202'),(r'^sinh học$','74201'),(r'^(?!công nghệ thông tin).*trí tuệ nhân tạo','74801'),(r'toán|khoa học dữ liệu|thống kê','74601'),(r'vật lý học|\bh[oó][áa] học','74401'),(r'khí tượng','74402'),
 (r'an toàn thông tin|công nghệ thông tin','74802'),(r'máy tính|trí tuệ nhân tạo|phần mềm|hệ thống thông tin','74801'),(r'hạt nhân','75204'),(r'cơ khí|cơ điện tử|hàng không|ô tô|tàu thủy|chế tạo máy','75201'),(r'điện|điều khiển|viễn thông|y sinh','75202'),(r'xây dựng|cơ sở hạ tầng','75802')]
def stem(o):
    v=o['vi']; semi=1 if re.search('bán dẫn|vi mạch|vi điện tử',v,re.I) else 0; c=str(o['c'] or ''); g=None
    if o['f'] not in STF: return None
    if re.match(r'7\d{6}',c): g=c[:5]
    else:
        for rx,k in STN:
            if re.search(rx,v,re.I): g=k; break
    if g not in extra['stem']['cut']: return None
    return g,1 if semi or g[:3] in('742','744','746') else 0
# universities
unis=[];seen=set();fix={x['id']:x for x in L('uni_more.json')['tuition_fixes']}
YR=dict(medicine=6,pharmacy=5,engineering=4,electronics=4,construction=4.5,architecture=5)
TE=dict(medicine=60e6,pharmacy=45e6,nursing=35e6)
for f in ['uni_north','uni_south','uni_more']:
    for u in L(f+'.json')['universities']:
        if u['id'] in seen:
            print('dup',u['id']); continue
        seen.add(u['id']); maj=[]
        nm=u['name_vi'].replace('Thành phố Hồ Chí Minh','TP.HCM').replace('Đại học Quốc gia','ĐHQG').replace('Trường Đại học','Trường ĐH')
        if u['id']=='HBT': nm='Trường ĐH Báo chí và Tuyên truyền'
        if u['id']=='HCH': nm='Trường ĐH Hành chính và Quản trị công'
        for m in u['majors']:
            t=m.get('tuition_vnd_per_year'); est=0
            if (not t or t[0] is None) and u['id'] in fix: t=fix[u['id']]['tuition_vnd_per_year']
            if u['id']=='DKC': t=None
            if not t or t[0] is None:
                b=TE.get(m['field'],28e6)*(1.6 if u['type']=='private' else 1); t=[b,b]; est=1
            sc=m.get('scale') or 30; cut=m['cutoff2026']; c30=None if cut is None else round(min(29.95,cut/sc*30),2)
            o=dict(c=m.get('code'),vi=m['name_vi'],en=m['name_en'],f=m['field'],cb=m.get('combos') or [],cut=cut,sc=sc,c30=c30,y=m.get('years') or YR.get(m['field'],4),t=[int(t[0]),int(t[1])])
            if est or m.get('tuition_estimate'): o['te']=1
            g=stem(o)
            if g and u['type']!='armed': o['st'],o['sb']=g
            k=re.search(r'Cutoff by combo:\s*(.*)',m.get('note') or '')
            if k:
                by={}
                for part in k.group(1).split(';'):
                    q=re.match(r'\s*([A-Z0-9, ]+)=([\d.]+)',part)
                    if q:
                        for c in q.group(1).split(','): by[c.strip()]=round(min(29.95,float(q.group(2).rstrip('.'))/sc*30),2)
                if len(set(by.values()))>1: o['by']=by
            # the southern research files use four field names the engine does not know
            v=m['name_vi']
            if o['f']=='health': o['f']='medicine' if re.search('Y khoa|Răng',v) else 'pharmacy' if v=='Dược' else 'nursing'
            o['f']={'agriculture':'agri','transport':'logistics','design':'arts'}.get(o['f'],o['f'])
            if m['field']=='health' and not m.get('years'): o['y']=YR.get(o['f'],4)
            if m['field']=='health' and est:
                b=TE.get(o['f'],28e6)*(1.6 if u['type']=='private' else 1); o['t']=[int(b),int(b)]
            # police and military places: one cutoff for each sex, and for north and south. CSH takes northern candidates only
            if o['f'] in('police','military'):
                o['sx']='F' if '(nữ' in v else 'M'; rg='N' if 'miền Bắc' in v or u['id']=='CSH' else 'S' if 'miền Nam' in v else None
                if rg: o['rg']=rg
            maj.append(o)
        x=dict(id=u['id'],vi=nm,en=u['name_en'],sh=u.get('short') or u['id'],ty=u['type'],prov=P(u['province']),src=u.get('cutoff_source'),tsrc=u.get('tuition_source'),maj=maj)
        unis.append(x)
# occupations
LV=['fresher','junior','middle','senior','manager']
MADE=dict(flight_attendant=[16e6,28e6],pilot=[70e6,170e6],psychologist=[10e6,18e6],domestic_worker=[6.5e6,10e6],farmer=[4.5e6,7e6],fisher=[4.8e6,8e6])
occ=[]
for o in jobs['occupations']:
    b=o['monthly_gross_vnd'] or {}; al=o.get('all_levels_vnd') or MADE.get(o['id']); blue=o['min_education'] in('none','thpt','vocational')
    pay={};est=[];dv={}
    if al:
        lo,hi=al; mid=(lo+hi)/2
        dv={'fresher':[lo*.85,lo*1.1],'junior':[lo,mid],'middle':[mid*.95,hi*.95],'senior':[hi*.95,hi*1.2],'manager':[hi*1.15,hi*1.6]} if not blue else {'fresher':[lo*.9,lo*1.12],'junior':[lo,mid],'middle':[mid*.95,hi*.95],'senior':[hi*.9,hi*1.12],'manager':[hi*1.1,hi*1.4]}
    for k in LV:
        r=b.get(k); g=(o.get('estimate_bands') or {}).get(k)
        if g: a,z=g; est.append(k)
        elif r:
            a,z=r
            if z/a>2.2: c=math.sqrt(a*z); a,z=c*.72,c*1.2
            if z<a*1.12: a,z=a*.92,a*1.08
            if al and k=='junior' and a>al[1]: a,z=dv[k]; est.append(k)
        elif al: a,z=dv[k]; est.append(k)
        else: continue
        pay[k]=[a,z]
    prev=0
    for k in LV:
        if k in pay:
            if pay[k][0]<prev*1.03: s=prev*1.05/pay[k][0]; pay[k]=[pay[k][0]*s,max(pay[k][1],pay[k][0]*s*1.25)]
            prev=pay[k][0]; pay[k]=[int(round(v/1e5)*1e5) for v in pay[k]]
    e=o['min_education']; f=o['fields']; i=o['id']
    if i=='pilot': e,f='university',['engineering','electronics','it']
    if i=='medical_technician': f=['nursing','science']
    if i=='chef': f=['tourism']
    if i=='hairdresser': f=['beauty']
    if i=='auto_technician': f=['automotive','engineering']
    if i in('welder','electrician'): f=['electronics','engineering','construction']
    if i=='seafarer': f=['logistics','engineering']
    x=dict(id=i,vi=o['name_vi'],en=o['name_en'],f=f,ed=e,pay=pay,src=o.get('source_url'))
    # levels whose pay is not cut by PAYK in work.js: it comes from what workers say they earn, not from job ads
    if o.get('no_ad_discount'): x['sv']=[LV.index(k) for k in o['no_ad_discount']]
    if i in('doctor','dentist'): x['med']=1
    if est: x['est']=[LV.index(k) for k in est]
    if i in('delivery_driver','farmer','fisher'): x['gig']=1
    occ.append(x)
ids={o['id'] for o in occ}
TOP=r"Samsung|Intel|LG |Viettel|Vietcombank|Techcombank|Unilever|Nestl|Deloitte|PwC|KPMG|EY |Shopee|Grab|HSBC|Petrovietnam|AstraZeneca|Huawei|L'Oréal|Coherent|FPT|VNG|Vinamilk|Four Seasons|UOB|Fulbright|OPSWAT|MoMo|Bosch|Toyota|Disney"
HI=r'Vin|BIDV|VPBank|ACB|MB\)|Hòa Phát|EVN|VNPT|Petrolimex|ACV|Vietnam Airlines|Vietjet|Masan|Coca|Pepsi|Carlsberg|Mondelez|AIA|Manulife|Danone|Beiersdorf|Tân Cảng|Agribank|Coteccons|THACO|Honda|Canon|HDBank|TPBank|SSI|Foxconn|Fushan|Wistron|LITEON|FedEx|DEEP|KMS|NashTech|MobiFone|CMC|AEON|PNJ|G-Group|Green SM'
emp=[]
def add(n,en,k,sec,hq,oc,src,gk):
    rp=1.22 if re.search(TOP,n) else 1.1 if re.search(HI,n) else 1.0
    emp.append(dict(n=n,en=en,k=k,sec=sec,prov=P(hq),occ=[i for i in oc if i in ids],rp=rp,src=src,gk=gk))
for e in jobs['employers']:
    n=re.sub(r'^Ngân hàng TMCP .*\((.+)\)$',r'Ngân hàng \1',e['name']); n=re.sub(r'^Ngân hàng Nông nghiệp.*\((.+)\)$',r'Ngân hàng \1',n); n=re.sub(r'^(Tập đoàn|Tổng công ty) .*\(([^)]+)\)$',r'\2',n)
    n=n.replace('Công ty CP ','').replace('Công ty TNHH ','').replace('Tập đoàn Công nghệ G-Group','G-Group')
    hq=e['hq_province'] or e.get('hq_province_unsourced') or 'TP. Hồ Chí Minh'
    k='unit' if e['kind']=='public_unit' else e['kind']
    add(n,(e['name_en'] or n) if k=='unit' else n,k,e['sector'],hq,e['occupations'],e.get('source_url'),0 if e['hq_province'] else 1)
FAC=['factory_worker','production_supervisor','electronics','automation','mechanical','accountant','hr']
FMCG=['sales','marketing','production_supervisor','factory_worker','logistics','accountant','hr']
IT=['software','ai_data','tester','data_analyst','devops_security','it_project_manager','ui_ux_designer','marketing','hr']
BANK=['bank_teller','credit_officer','financial_analyst','data_analyst','accountant','software','marketing','hr']
AUD=['auditor','accountant','financial_analyst','lawyer']; MED=['doctor','nurse','pharmacist','medical_technician','physiotherapist']
S='TP. Hồ Chí Minh';H='Hà Nội'
MORE=[('Samsung Electronics Việt Nam','fdi','điện tử','Bắc Ninh',FAC+['software']),('LG Display Việt Nam Hải Phòng','fdi','điện tử','Hải Phòng',FAC),('Intel Products Việt Nam','fdi','bán dẫn',S,['semiconductor','electronics','automation','production_supervisor','accountant','hr']),('Foxconn Việt Nam','fdi','điện tử','Bắc Ninh',FAC),('Canon Việt Nam','fdi','thiết bị văn phòng',H,FAC),('Toyota Việt Nam','fdi','ô tô','Phú Thọ',FAC+['auto_technician','sales']),('Honda Việt Nam','fdi','xe máy, ô tô','Phú Thọ',FAC+['auto_technician','sales']),('Bosch Việt Nam','fdi','công nghệ, phụ tùng',S,['software','automation','mechanical','electronics','production_supervisor']),('Grab Việt Nam','fdi','gọi xe, giao hàng',S,IT+['customer_service','delivery_driver']),('Shopee Việt Nam','fdi','thương mại điện tử',S,['ecommerce','data_analyst','marketing','customer_service','warehouse_staff','logistics','delivery_driver','hr']),('HSBC Việt Nam','fdi','ngân hàng',S,BANK),('PwC Việt Nam','fdi','kiểm toán, tư vấn',S,AUD),('KPMG Việt Nam','fdi','kiểm toán, tư vấn',H,AUD),('EY Việt Nam','fdi','kiểm toán, tư vấn',S,AUD),('AEON Việt Nam','fdi','bán lẻ',S,['retail_staff','customer_service','logistics','marketing','accountant']),('PouYuen Việt Nam','fdi','da giày',S,['garment_worker','production_supervisor','hr','accountant']),
('Vinamilk','private','sữa',S,FMCG+['agri_engineer']),('VNG','private','công nghệ',S,IT+['graphic_designer','content_creator']),('MoMo','private','ví điện tử',S,IT+['customer_service']),('THACO','private','ô tô, cơ khí','Đà Nẵng',FAC+['auto_technician','welder','sales']),('Ngân hàng Quân đội (MB)','private','ngân hàng',H,BANK),('Ngân hàng TPBank','private','ngân hàng',H,BANK),('Chứng khoán SSI','private','chứng khoán',S,['securities_broker','financial_analyst','accountant','software','lawyer']),('PNJ','private','trang sức',S,['retail_staff','sales','marketing','accountant','graphic_designer']),('KMS Technology','private','phần mềm',S,IT),('NashTech Việt Nam','fdi','phần mềm',H,IT),('Bệnh viện Đa khoa Tâm Anh','private','y tế',H,MED),('Hệ thống Bệnh viện Hoàn Mỹ','private','y tế',S,MED+['dentist']),('Dược Hậu Giang','private','dược','Cần Thơ',['pharmacist','factory_worker','sales','researcher','accountant']),('Traphaco','private','dược',H,['pharmacist','factory_worker','sales','researcher']),('Highlands Coffee','private','đồ uống',S,['barista_waiter','retail_staff','marketing','accountant']),('Vinschool','private','giáo dục',H,['private_teacher','english_teacher','psychologist','accountant']),('Anh văn Hội Việt Mỹ (VUS)','private','trung tâm tiếng Anh',S,['english_teacher','customer_service','marketing']),
('MobiFone','soe','viễn thông',H,['software','devops_security','electronics','sales','customer_service','accountant']),('Vietnam Post','soe','bưu chính',H,['delivery_driver','warehouse_staff','logistics','customer_service','accountant','truck_driver']),
('Đài Truyền hình Việt Nam (VTV)','unit','truyền hình',H,['journalist','graphic_designer']),('Đài Tiếng nói Việt Nam (VOV)','unit','phát thanh',H,['journalist'])]
for n,k,sec,hq,oc in MORE: add(n,n,k,sec,hq,oc,None,1)
# new employers go after this line: saves store an employer by its number
for e in extra['employers']: add(e['name'],e['name_en'],e['kind'],e['sector'],e['hq_province'],e['occupations'],e['source_url'],0)
# misc
names=dict(sur=soc['names']['surnames'],M=soc['names']['male'],F=soc['names']['female'])
mort={k:[[r['age_from'],r['age_to'] or 110,r['q']] for r in soc['mortality'][v]] for k,v in(('M','male'),('F','female'))}
key={'Toán':'toan','Ngữ văn':'van','Vật lí':'ly','Hóa học':'hoa','Sinh học':'sinh','Lịch sử':'su','Địa lí':'dia','Tin học':'tin'}
ex={}
for s in soc['exam2026']['subjects']:
    n=s['name'].lower(); k=key.get(s['name']) or ('anh' if 'ngoại ngữ' in n else 'ktpl' if 'pháp luật' in n else 'cnnn' if 'nông' in n else 'cncn')
    ex[k]=[s['mean'],s['sd']]
print(ex)
state=dict(min=[[m['name_vi'],m['name_en']] for m in st['tables']['ministries']],dep=[[m['name_vi'],m['name_en']]+([1] if 'Quy hoạch' in m['name_vi'] else []) for m in st['tables']['departments'] if m['type']=='uniform' or 'Quy hoạch' in m['name_vi']])
gif=[dict(n=g['name_vi'],en=g['name_en'],p=P(g['province']),**({'c':g['classes']} if g.get('classes') else {})) for g in sch['gifted']]
high=[dict(n=re.sub(r' \(khu vực \d+\)$','',g['name_vi']),p=P(g['province']),c=g['cutoff2026'] if g.get('scale') in(None,30) else None) for g in sch['public_high']]
col=[]
for c in sch['colleges']:
    pr=[]
    for p in c['programmes']:
        t=p.get('tuition_vnd_per_year'); e=0
        if not t or t[0] is None: t=[16e6,16e6]; e=1
        pr.append([p['name_vi'],p['name_en'],p['field'],math.ceil(p.get('years') or 3),int(sum(t)/2),e])
    col.append(dict(n=c['name_vi'],en=c['name_en'],p=P(c['province']),pr=pr))
F={}
for d,t in((law,'law'),(st,'state'),(st2,'state'),(law2,'law'),(soc,'stat'),(sch,'school'),(extra,'law')):
    for f in d['facts']: F[f['id']]=dict(f,_t=f.get('t',t))
WANT='exec_pay_2026 exec_pay_navigos school_post_pc hospital_post_pc oly_team_2026 oly_reward_state oly_reward_prov olpsv_talent olpsv_master olpsv_master_uit olpsv_math olpsv_it icpc_rounds icpc_apac extra_pay_savings law_making_support hn_hcmc_income extra_pay_hanoi extra_pay_hcmc extra_pay_haiphong extra_pay_danang central_special_pay_ended institute_no_allowance scientist_income_state teacher_pay_hcmc_new tutoring_bans tutoring_duties tutoring_hours tutoring_fines_draft tutoring_fees tutoring_setup lecturer_income_ueh lecturer_income_ueh_phd lecturer_income_hcm lecturer_income_hue lecturer_income_uel_ms lecturer_income_private phd_start_step prof_scope prof_general prof_minimum_1 prof_minimum_2 prof_cancel vnu_paper_award staff_outside_work inventor_share prof_hours_leave teacher_late_retire company_assets_apart rehab_term hotline_111 scam_compound tobacco_deaths quitline penal_drugs penal_drug_use penal_theft penal_corruption penal_bribe_giving penal_tax_evasion penal_fraud penal_gambling penal_trade penal_probation_record licence_class_a pickup_reg vehicle_price_ranges company_capital_change officer_rank_ceiling officer_promotion police_rank_ceiling officer_allowance officer_business_wait gifted_classes gifted_exam police_admission police_screening cadet_support stem_scholarship stem_scholarship_cut merit_scholarship vinuni_scholarship vinuni_graduate rmit_scholarship fulbright_scholarship buv_scholarship sat_fee intern_pay pit_brackets pit_deductions pit_lottery pit_family_exemption pit_real_estate_sale pit_only_home_exemption pit_shares pit_savings_interest base_salary regional_minimum_wage minimum_wage_2027 si_rates_private si_caps si_rates_civil_servant pension_formula retirement_age unemployment_benefit maternity_leave maternity_benefit paternity_leave childbirth_cash one_off_withdrawal social_pension hi_coverage hkd_threshold hkd_pit_rates hkd_vat_rates household_vat_base cit_rates cit_micro_exemption marriage_age children_number_free divorce_rules child_support military_age military_length military_deferral military_evasion ielts_fee lottery_south noxh_resale ev_registration military_discharge military_allowance drink_driving vape_ban driving_licence id_card social_housing_income social_housing_loan_policy_bank reg_tax_motorbike reg_tax_car export_korea_eps export_korea_eps_conditions export_japan export_taiwan export_germany_nursing penal_code_switch bribe_taking bribe_giving_threshold fraud_threshold tax_evasion_threshold theft_from_mar_2027 gambling gov_structure_2026 province_departments commune_structure central_cities recruit_conditions_art19 priority_points exam_round1 exam_round2 exam_ranking no_probation excellent_graduates salary_formula step_years over_frame public_duty_allowance_commune public_duty_allowance_other_levels leader_term leader_general_conditions title_standards post_rank_match commune_allowances allowance_province allowance_ministry_vu state_leader_salary ubnd_election ubnd_approval ministers_appointment pm_election senior_rank_no_fixed_years party_age_education party_admission_2026 election_ages na_election_2026_outsiders election_consultations election_votes_needed gift_rules asset_declaration no_private_business discipline_forms_2025 teacher_pay_scale_2026 teacher_allowance_by_level health_pay_scale medical_allowance_ordinary_ward officer_rank_pay army_age_limits police_age_limits voluntary_si dependant_income_limit social_housing_home_rule reg_tax_house soldier_rank_allowance lecturer_pay_scale_2026 medical_allowance_2026 discipline_pay_step_delay life_expectancy sex_ratio_birth income_quintiles income_top income_provinces admission_rules stem_loan apartment_price deposit_rate mortgage_floating vnindex gold direct_hsg_quoc_gia medical_practice_months medical_licence_exam phd_rule master_rule grade10_hanoi_2026 grade10_hcm_2026 voc_free_trung_cap tutoring_rule interest_cap young_workers refuse_danger mlm_rule overtime_pay overtime_limits house_price_hanoi house_price_hcmc house_price_street flat_price_hcmc_districts flat_price_hanoi_rings flat_price_danang hkd_one_per_person pharmacy_owner clinic_lead karaoke_licence karaoke_excise listing_rules hose_merge inherit_ranks inherit_two_thirds inherit_refuse inherit_debts inherit_joint_property pit_inheritance_gift'.split()
src=[]
for w in WANT:
    if w not in F: print('missing fact',w); continue
    f=F[w]; src.append([f['_t'],f['text_vi'],f['text_en'],f.get('doc') or '',f.get('source_url') or '',1 if f.get('confidence')=='high' else 0])
quiz=[[q['q_vi'],q['q_en'],q['options'],q['answer'],q['why_vi'],q['why_en']] for q in L('quiz.json')]
def dump(n,a):
    with open(O+n,'w',encoding='utf-8',newline='\n') as f: f.write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in a)+'\n]\n')
dump('uni.json',unis);dump('occ.json',occ);dump('emp.json',emp);dump('prov.json',prov);dump('quiz.json',quiz);dump('sources.json',src);dump('schools.json',[dict(gif=gif),dict(high=high),dict(col=col)])
SF={f['id']:f['value'] for f in soc['facts']}; nat=SF['income_quintiles']['national']
# three classes above the official five: from the income shares of the top 10% and top 1%, with a Pareto tail in between (estimate)
tv=F['income_top']['value']; tail=math.log(tv['top1']/tv['top10'])/math.log(0.1); share=lambda p: tv['top10']*(p/10)**tail
band=lambda a,b: round((share(a)-(share(b) if b else 0))/(a-b)*nat['average'],-6)
eco=dict(intern=F['intern_pay']['value'],q=[nat['q%d'%i] for i in range(1,6)]+[band(5,1),band(1,0.1),band(0.1,0)],natInc=nat['average'],depNom=SF['deposit_rate']['counter_12m_mean']/100,homeNom=SF['mortgage_floating']['pct_year'][0]/100)
dump('misc.json',[dict(names=names),dict(mort=mort),dict(exam=ex),dict(state=state),dict(eco=eco),dict(hol={k:v for k,v in extra['holistic'].items() if k[0]!='_'}),dict(stem={k:v for k,v in extra['stem'].items() if k[0]!='_'})])
print(len(unis),sum(len(u['maj']) for u in unis),len(occ),len(emp),len(src),len(gif),len(high),len(col))
for o in occ:
    if o['id'] in('software','it_support','ui_ux_designer','factory_worker','ai_data','pilot','doctor','garment_worker','hr'): print(o['id'],{k:[a/1e6 for a in v] for k,v in o['pay'].items()},o.get('est'))
print([e['n'] for e in emp if e['k'] in('soe','unit')])
