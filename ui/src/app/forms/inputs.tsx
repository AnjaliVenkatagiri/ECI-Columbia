import React, { useEffect, useMemo, useState } from 'react';
import {
  Card,
  CardHeader,
  Typography,
  IconButton,
  Drawer,
  Box,
  Button,
  TextField,
  Tabs,
  Tab,
  Checkbox,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { DataGrid, GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import { INPUTservice } from '../../../../libs/shared-services/src/input/input.services';
import DeleteIcon from '@mui/icons-material/Delete';
import { message, notification, Row } from 'antd';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import {
  ApproveInputIdReq,
  InputReq,
  StatusEnum,
  // } from '../../../../../columbia/libs/shared-models/src';
} from '../../../../libs/shared-models/src/index';
import { DataSave } from './input-entity';
const axios = require('axios');
import CircularProgress from '@mui/material/CircularProgress';
// import CircularIndeterminate from '../icon/inProgress';
// import { InputGap } from '../../../../services/columbia-service/src/app/dto/input-gap.dto';
import { InputGap } from '../../../../services/co-line/src/app/dto/input-gap.dto';
import DownloadIcon from '@mui/icons-material/Download';
import path, { resolve } from 'path';
import * as fs from 'fs';
import './input-entity';

interface RowData {
  id: number;
  ciNumber: string;
  ansNumber: string;
  bookingNumber: string;
  loadingPort: string;
  dischargePort: string;
  vesselName: string;
  typeOfShipment: string;
  crmInvQty: string;
  gtnInvQty: string;
  // idr: string;
  invoiceIssueDate: string;
  status: StatusEnum;
  sNo?: number; // Optional because it will be added later
}

// Define a new type for the form data including status
type FormData = Omit<RowData, 'id'>;

const InputData: React.FC = () => {
  const [mainData, setMainData] = useState<RowData[]>([]);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [value, setValue] = useState<StatusEnum>(StatusEnum.OPEN);
  const [tabName, setTabName] = useState<string>('OPEN');
  const [loading, setLoading] = useState<boolean>(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading1, setLoading1] = useState<boolean>(false);

  const [fileUploadDrawerOpen, setFileUploadDrawerOpen] =
    useState<boolean>(false);
  const [formData, setFormData] = useState<FormData>({
    ciNumber: '',
    ansNumber: '',
    bookingNumber: '',
    loadingPort: '',
    dischargePort: '',
    crmInvQty: '',
    gtnInvQty: '',
    vesselName: '',
    typeOfShipment: '',
    // idr: '',
    invoiceIssueDate: '',
    status: StatusEnum.OPEN, // Set default status to OPEN
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [coNo, setCoNo] = useState<string[]>([]);
  const [boNo, setBoNo] = useState<string[]>([]);
  const [counts, setCounts] = useState({
    OPEN: 0,
    FAILED: 0,
    COMPLETED: 0,
  });
  const [checkBoxId, setId] = useState([]);
  const [disabled, setDisable] = useState(true);
  const [dropdownPortData, setDropdownData] = useState([]);
  const [dropdownPort, setDropdownPort] = useState([]);
  const [dropdownPort1, setDropdownPort1] = useState([]);
  const arr: any[] = [];
  const [cpData, setCPData] = useState<any[]>([]);
  const [cpData1, setCPData1] = useState<any[]>([]);

  const tabData = [
    {
      key: StatusEnum.OPEN,
      label: `OPEN (${counts.OPEN})`,
      color: 'blue',
    },
    {
      key: StatusEnum.FAILED,
      label: `FAILED (${counts.FAILED})`,
      color: 'red',
    },
    {
      key: StatusEnum.COMPLETED,
      label: `COMPLETED (${counts.COMPLETED})`,
      color: 'lightgreen',
    },
  ];

  useEffect(() => {
    getDropdownData();
    // getDropdownPortData();
    getData();
  }, []);

  // const [rowData, setRowData] = useState(rows);

  // const handleStatusChange = (id, newStatus) => {
  //   setRowData((prevData) =>
  //     prevData.map((row) =>
  //       row.id === id ? { ...row, status: newStatus } : row
  //     )
  //   );
  // };

  // { const savePortAndCountryData = () => {
  //   service.savePortAndCountryData(cpData, cpData1).then((item) => {
  //     if (item.status) {
  //       getData(); // Refresh the data after saving
  //       message.success('Data Saved');
  //       setIsFrozen(true); // Freeze all fields except checkbox
  //     }
  //   });}

  const savePortAndCountryData = () => {
    service.savePortAndCountryData(cpData, cpData1).then((item: any) => {
      if (item.status) {
        getData();
        message.success('Data Saved');
        setIsFrozen(true);
      }
    });
  };

  const getDropdownPortData = (value: any) => {
    service.getDropdownPortData(value).then((item) => {
      if (item.status) {
        console.log(item.data, 'item.data');
        setDropdownPort(item.data);
      }
    });
  };

  const getDropdownPortData1 = (value: any) => {
    service.getDropdownPortData(value).then((item) => {
      if (item.status) {
        console.log(item.data, 'item.data');
        setDropdownPort1(item.data);
      }
    });
  };

  const getDropdownData = () => {
    service.getDropdownData().then((item) => {
      if (item.status) {
        console.log(item.data, 'dropdown');
        // setDropdownPortData(item.data);
        // item.data.map((item:any)=>{
        // arr.push(item)

        setDropdownData(item.data);
        // })
        // console.log(arr, 'arrdrop')
      }
    });
  };

  const getDefaultData = (value: any) => {
    service.getDefaultData(value).then((item: any) => {
      if (item.status) {
        // setDropdownPort1(item.data);
      }
    });
  };

  // useEffect(() => {
  //   getData(); // Fetch data when the component mounts

  //   const interval = setInterval(() => {
  //     getData(); // Fetch data every 20 seconds
  //   }, 10000); // 20000 ms = 20 seconds

  //   return () => clearInterval(interval); // Cleanup interval on component unmount
  // }, []); // Empty dependency array ensures this runs once on mount
  const handleFileUploadDrawerToggle = () => {
    setFileUploadDrawerOpen(!fileUploadDrawerOpen);
  };
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setSelectedFile(event.target.files[0]);
    }
  };
  const handleFileUpload = async () => {
    if (selectedFile) {
      const formData = new FormData();
      formData.append('file', selectedFile);

      try {
        setLoading(true); // Show loading spinner or similar UI element

        // Assume your service is available to make the API call
        const res = await service.saveExcelValuesToInput(formData);

        setLoading(false); // Hide loading spinner or similar UI element

        if (res.status) {
          message.success('File uploaded and data saved successfully');
          setFileUploadDrawerOpen(false);
          getData(); // Refresh data
        } else {
          // message.error(res.internalMessage || 'File upload failed');
          message.error({
            content: (
              <div style={{ whiteSpace: 'pre-line' }}>
                {res.internalMessage || 'File upload failed'}
              </div>
            ),
            duration: 5,
          });
        }
      } catch (error) {
        setLoading(false); // Hide loading spinner or similar UI element
        message.error('An error occurred');
      }
    } else {
      message.error('Please select a file to upload');
    }
  };

  // const getData = () => {
  //   service
  //     .getInputData()
  //     .then((res) => {
  //       if (res.data) {
  //         console.log('Original data:', res.data);

  //         // Reassign sNo starting from 1
  //         const dataWithSNo = res.data.map((item: RowData, index: number) => ({
  //           ...item,
  //           sNo: index + 1, // Ensuring sNo starts from 1
  //         }));

  //         console.log('Data with updated sNo:', dataWithSNo);

  //         setMainData(dataWithSNo); // Update the state with correctly numbered data
  //         setCounts({
  //           OPEN: dataWithSNo.filter((row) => row.status === StatusEnum.OPEN).length,
  //           FAILED: dataWithSNo.filter((row) => row.status === StatusEnum.FAILED).length,
  //           COMPLETED: dataWithSNo.filter((row) => row.status === StatusEnum.COMPLETED).length,
  //         });
  //         message.success(res.internalMessage, 2);
  //       } else {
  //         console.error('Data retrieval failed:', res.internalMessage);
  //         message.error(res.internalMessage, 2);
  //       }
  //     })
  //     .catch((error) => {
  //       console.error('Error fetching data:', error);
  //       message.error('Failed to fetch data', 2);
  //     });
  // };
  const getData = () => {
    service
      .getInputData()
      .then((res) => {
        if (res.data) {
          console.log('Original data:', res.data);
          // setDropdownPort1(res.data);
          // Reassign sNo for all data based on its tab position
          const dataWithSNo = res.data.map((item: RowData, index: number) => ({
            ...item,
            sNo: index + 1, // Ensure sNo starts from 1
          }));

          console.log('Data with updated sNo:', dataWithSNo);

          // Update the state with correctly numbered data
          setMainData(dataWithSNo);

          // Separate the data into tabs
          const openData = dataWithSNo.filter(
            (row: { status: StatusEnum }) => row.status === StatusEnum.OPEN
          );
          const failedData = dataWithSNo.filter(
            (row: { status: StatusEnum }) => row.status === StatusEnum.FAILED
          );
          const completedData = dataWithSNo.filter(
            (row: { status: StatusEnum }) => row.status === StatusEnum.COMPLETED
          );

          // Recalculate sNo for each tab
          const recalculatedOpenData = openData.map(
            (item: any, index: number) => ({
              ...item,
              sNo: index + 1,
            })
          );

          const recalculatedFailedData = failedData.map(
            (item: any, index: number) => ({
              ...item,
              sNo: index + 1,
            })
          );

          const recalculatedCompletedData = completedData.map(
            (item: any, index: number) => ({
              ...item,
              sNo: index + 1,
            })
          );

          // Update the counts for each status
          setCounts({
            OPEN: recalculatedOpenData.length,
            FAILED: recalculatedFailedData.length,
            COMPLETED: recalculatedCompletedData.length,
          });

          // Set the data for each tab
          setMainData([
            ...recalculatedOpenData,
            ...recalculatedFailedData,
            ...recalculatedCompletedData,
          ]);
        } else {
          setMainData([]);
          setCounts({ OPEN: 0, FAILED: 0, COMPLETED: 0 });
        }
      })
      .catch((error) => {
        console.error('Error fetching data:', error);
        message.error('Failed to fetch data', 2);
      });
  };

  function handleDelete(id: any) {
    const req = new InputGap();
    req.id = id;
    service.deleteRecord(req).then((res: any) => {
      getData();
    });
  }

  function handleDelete1(id: any) {
    const req = new InputGap();
    req.id = id;
    service.deleteRecord1(req).then((res: any) => {
      getData();
    });
  }

  // const [searchTerm, setSearchTerm] = useState('');
  // const [selectedCountry, setSelectedCountry] = useState('');

  // Filter the data based on the search term
  // const filteredData = dropdownPortData.map((item: any) =>
  //   item.country.toLowerCase().includes(searchTerm.toLowerCase())
  // );

  // const handleDropdown = () => {
  //   return filteredData.map((item: any) => (
  //     <MenuItem key={item.country} value={item.country}>
  //       {item.country}
  //     </MenuItem>
  //   ));
  // };

  // const handlePort = () =>{
  // return dropdownPort.map((item:any) => (
  //   <MenuItem key={item.port} value={item.port}>
  //     {item.port}
  //   </MenuItem>
  // ))
  // }

  // const countriesLoading = [
  //   {
  //     country: 'AFGHANISTAN',
  //   },
  //   {
  //     country: 'ALAND ISLANDS',
  //   },
  //   {
  //     country: 'ALBANIA',
  //   },
  //   {
  //     country: 'ALGERIA',
  //   },
  //   {
  //     country: 'AMERICAN SAMOA',
  //   },
  //   {
  //     country: 'ANDORRA',
  //   },
  //   {
  //     country: 'ANGUILLA',
  //   },
  //   {
  //     country: 'ANTARCTICA',
  //   },
  //   {
  //     country: 'ANTIGUA AND BARBUDA',
  //   },
  //   {
  //     country: 'ARGENTINA',
  //   },
  //   {
  //     country: 'ARMENIA',
  //   },
  //   {
  //     country: 'ARUBA',
  //   },
  //   {
  //     country: 'AUSTRALIA',
  //   },
  //   {
  //     country: 'AZERBAIJAN',
  //   },
  //   {
  //     country: 'BAHAMAS',
  //   },
  //   {
  //     country: 'BAHRAIN',
  //   },
  //   {
  //     country: 'BANGLADESH',
  //   },
  //   {
  //     country: 'BARBADOS',
  //   },
  //   {
  //     country: 'BELARUS',
  //   },
  //   {
  //     country: 'BELGIUM',
  //   },
  //   {
  //     country: 'BELIZE',
  //   },
  //   {
  //     country: 'BENIN',
  //   },
  //   {
  //     country: 'BERMUDA',
  //   },
  //   {
  //     country: 'BHUTAN',
  //   },
  //   {
  //     country: 'BOLIVIA',
  //   },
  //   {
  //     country: 'BONAIRE',
  //   },
  //   {
  //     country: 'BOSNIA AND HERZEGOVINA',
  //   },
  //   {
  //     country: 'BOTSWANA',
  //   },
  //   {
  //     country: 'BRAZIL',
  //   },
  //   {
  //     country: 'BRITISH INDIAN OCEAN TERRITORY',
  //   },
  //   {
  //     country: 'BRUNEI',
  //   },
  //   {
  //     country: 'BULGARIA',
  //   },
  //   {
  //     country: 'BURKINA FASO',
  //   },
  //   {
  //     country: 'BURUNDI',
  //   },
  //   {
  //     country: 'CAMBODIA',
  //   },
  //   {
  //     country: 'CAMEROON',
  //   },
  //   {
  //     country: 'CANADA',
  //   },
  //   {
  //     country: 'CAPE VERDE',
  //   },
  //   {
  //     country: 'CAYMAN ISLANDS',
  //   },
  //   {
  //     country: 'CENTRAL AFRICAN REPUBLIC',
  //   },
  //   {
  //     country: 'CHAD',
  //   },
  //   {
  //     country: 'CHILE',
  //   },
  //   {
  //     country: 'CHINA',
  //   },
  //   {
  //     country: 'CHRISTMAS ISLAND',
  //   },
  //   {
  //     country: 'COCOS (KEELING) ISLANDS',
  //   },
  //   {
  //     country: 'COLOMBIA',
  //   },
  //   {
  //     country: 'COMOROS',
  //   },
  //   {
  //     country: 'CONGO',
  //   },
  //   {
  //     country: 'COOK ISLANDS',
  //   },
  //   {
  //     country: 'COSTA RICA',
  //   },
  //   {
  //     country: 'CROATIA',
  //   },
  //   {
  //     country: 'CROSS NATIONAL REGIONS',
  //   },
  //   {
  //     country: 'CURACAO',
  //   },
  //   {
  //     country: 'CYPRUS',
  //   },
  //   {
  //     country: 'CZECH REPUBLIC',
  //   },
  //   {
  //     country: 'DENMARK',
  //   },
  //   {
  //     country: 'DJIBOUTI',
  //   },
  //   {
  //     country: 'DOMINICA',
  //   },
  //   {
  //     country: 'DOMINICAN REPUBLIC',
  //   },
  //   {
  //     country: 'ECUADOR',
  //   },
  //   {
  //     country: 'EGYPT',
  //   },
  //   {
  //     country: 'EL SALVADOR',
  //   },
  //   {
  //     country: 'EQUATORIAL GUINEA',
  //   },
  //   {
  //     country: 'ERITREA',
  //   },
  //   {
  //     country: 'ESTONIA',
  //   },
  //   {
  //     country: 'ESWATINI',
  //   },
  //   {
  //     country: 'ETHIOPIA',
  //   },
  //   {
  //     country: 'FAROE ISLANDS',
  //   },
  //   {
  //     country: 'FIJI',
  //   },
  //   {
  //     country: 'FINLAND',
  //   },
  //   {
  //     country: 'FRANCE',
  //   },
  //   {
  //     country: 'FRENCH GUIANA',
  //   },
  //   {
  //     country: 'FRENCH POLYNESIA',
  //   },
  //   {
  //     country: 'FRENCH SOUTHERN TERRITORIES',
  //   },
  //   {
  //     country: 'GABON',
  //   },
  //   {
  //     country: 'GAMBIA',
  //   },
  //   {
  //     country: 'GEORGIA',
  //   },
  //   {
  //     country: 'GERMANY',
  //   },
  //   {
  //     country: 'GHANA',
  //   },
  //   {
  //     country: 'GIBRALTAR',
  //   },
  //   {
  //     country: 'GREECE',
  //   },
  //   {
  //     country: 'GREENLAND',
  //   },
  //   {
  //     country: 'GRENADA',
  //   },
  //   {
  //     country: 'GUADELOUPE',
  //   },
  //   {
  //     country: 'GUAM',
  //   },
  //   {
  //     country: 'GUATEMALA',
  //   },
  //   {
  //     country: 'GUERNSEY',
  //   },
  //   {
  //     country: 'GUINEA',
  //   },
  //   {
  //     country: 'GUINEA-BISSAU',
  //   },
  //   {
  //     country: 'GUYANA',
  //   },
  //   {
  //     country: 'HAITI',
  //   },
  //   {
  //     country: 'HEARD AND MCDONALD ISLANDS',
  //   },
  //   {
  //     country: 'HOLY SEE (VATICAN CITY STATE)',
  //   },
  //   {
  //     country: 'HONDURAS',
  //   },
  //   {
  //     country: 'HONG KONG',
  //   },
  //   {
  //     country: 'HUNGARY',
  //   },
  //   {
  //     country: 'ICELAND',
  //   },
  //   {
  //     country: 'INDIA',
  //   },
  //   {
  //     country: 'INDONESIA',
  //   },
  //   {
  //     country: 'IRELAND',
  //   },
  //   {
  //     country: 'ISLE OF MAN',
  //   },
  //   {
  //     country: 'ISRAEL',
  //   },
  //   {
  //     country: 'ITALY',
  //   },
  //   {
  //     country: 'JAMAICA',
  //   },
  //   {
  //     country: 'JAPAN',
  //   },
  //   {
  //     country: 'JERSEY',
  //   },
  //   {
  //     country: 'JORDAN',
  //   },
  //   {
  //     country: 'KAZAKHSTAN',
  //   },
  //   {
  //     country: 'KENYA',
  //   },
  //   {
  //     country: 'KIRIBATI',
  //   },
  //   {
  //     country: 'KOREA',
  //   },
  //   {
  //     country: 'KUWAIT',
  //   },
  //   {
  //     country: 'KYRGYZSTAN',
  //   },
  //   {
  //     country: 'LAOS',
  //   },
  //   {
  //     country: 'LATVIA',
  //   },
  //   {
  //     country: 'LEBANON',
  //   },
  //   {
  //     country: 'LESOTHO',
  //   },
  //   {
  //     country: 'LIECHTENSTEIN',
  //   },
  //   {
  //     country: 'LITHUANIA',
  //   },
  //   {
  //     country: 'LUXEMBOURG',
  //   },
  //   {
  //     country: 'MACAO',
  //   },
  //   {
  //     country: 'MADAGASCAR',
  //   },
  //   {
  //     country: 'MALAWI',
  //   },
  //   {
  //     country: 'MALAYSIA',
  //   },
  //   {
  //     country: 'MALDIVES',
  //   },
  //   {
  //     country: 'MALI',
  //   },
  //   {
  //     country: 'MALTA',
  //   },
  //   {
  //     country: 'MARSHALL ISLANDS',
  //   },
  //   {
  //     country: 'MARTINIQUE',
  //   },
  //   {
  //     country: 'MAURITANIA',
  //   },
  //   {
  //     country: 'MAURITIUS',
  //   },
  //   {
  //     country: 'MAYOTTE',
  //   },
  //   {
  //     country: 'MEXICO',
  //   },
  //   {
  //     country: 'MICRONESIA, FEDERATED STATES OF',
  //   },
  //   {
  //     country: 'MOLDOVA',
  //   },
  //   {
  //     country: 'MONACO',
  //   },
  //   {
  //     country: 'MONGOLIA',
  //   },
  //   {
  //     country: 'MONTENEGRO',
  //   },
  //   {
  //     country: 'MONTSERRAT',
  //   },
  //   {
  //     country: 'MOROCCO',
  //   },
  //   {
  //     country: 'MOZAMBIQUE',
  //   },
  //   {
  //     country: 'MYANMAR',
  //   },
  //   {
  //     country: 'NAMIBIA',
  //   },
  //   {
  //     country: 'NAURU',
  //   },
  //   {
  //     country: 'NEPAL',
  //   },
  //   {
  //     country: 'NETHERLANDS',
  //   },
  //   {
  //     country: 'NEW CALEDONIA',
  //   },
  //   {
  //     country: 'NEW ZEALAND',
  //   },
  //   {
  //     country: 'NICARAGUA',
  //   },
  //   {
  //     country: 'NIGER',
  //   },
  //   {
  //     country: 'NIGERIA',
  //   },
  //   {
  //     country: 'NIUE',
  //   },
  //   {
  //     country: 'NORFOLK ISLAND',
  //   },
  //   {
  //     country: 'NORTH KOREA',
  //   },
  //   {
  //     country: 'NORTH MACEDONIA',
  //   },
  //   {
  //     country: 'NORTHERN MARIANA ISLANDS',
  //   },
  //   {
  //     country: 'NORWAY',
  //   },
  //   {
  //     country: 'OMAN',
  //   },
  //   {
  //     country: 'PAKISTAN',
  //   },
  //   {
  //     country: 'PALAU',
  //   },
  //   {
  //     country: 'PALESTINE',
  //   },
  //   {
  //     country: 'PANAMA',
  //   },
  //   {
  //     country: 'PAPUA NEW GUINEA',
  //   },
  //   {
  //     country: 'PARAGUAY',
  //   },
  //   {
  //     country: 'PERU',
  //   },
  //   {
  //     country: 'PHILIPPINES',
  //   },
  //   {
  //     country: 'PITCAIRN',
  //   },
  //   {
  //     country: 'POLAND',
  //   },
  //   {
  //     country: 'PORTUGAL',
  //   },
  //   {
  //     country: 'PUERTO RICO',
  //   },
  //   {
  //     country: 'QATAR',
  //   },
  //   {
  //     country: 'REUNION',
  //   },
  //   {
  //     country: 'ROMANIA',
  //   },
  //   {
  //     country: 'RUSSIA',
  //   },
  //   {
  //     country: 'RWANDA',
  //   },
  //   {
  //     country: 'SAINT BARTHELEMY',
  //   },
  //   {
  //     country: 'SAINT HELENA',
  //   },
  //   {
  //     country: 'SAINT KITTS AND NEVIS',
  //   },
  //   {
  //     country: 'SAINT LUCIA',
  //   },
  //   {
  //     country: 'SAINT MARTIN',
  //   },
  //   {
  //     country: 'SAINT PIERRE AND MIQUELON',
  //   },
  //   {
  //     country: 'SAINT VINCENT AND THE GRENADINES',
  //   },
  //   {
  //     country: 'SAMOA',
  //   },
  //   {
  //     country: 'SAN MARINO',
  //   },
  //   {
  //     country: 'SAO TOME AND PRINCIPE',
  //   },
  //   {
  //     country: 'SAUDI ARABIA',
  //   },
  //   {
  //     country: 'SENEGAL',
  //   },
  //   {
  //     country: 'SERBIA',
  //   },
  //   {
  //     country: 'SEYCHELLES',
  //   },
  //   {
  //     country: 'SINGAPORE',
  //   },
  //   {
  //     country: 'SINT MAARTEN (DUTCH PART)',
  //   },
  //   {
  //     country: 'SLOVAKIA',
  //   },
  //   {
  //     country: 'SLOVENIA',
  //   },
  //   {
  //     country: 'SOLOMON ISLANDS',
  //   },
  //   {
  //     country: 'SOMALIA',
  //   },
  //   {
  //     country: 'SOUTH AFRICA',
  //   },
  //   {
  //     country: 'SOUTH GEORGIA AND THE SOUTH SANDWICH ISLANDS',
  //   },
  //   {
  //     country: 'SPAIN',
  //   },
  //   {
  //     country: 'SRI LANKA',
  //   },
  //   {
  //     country: 'SURINAME',
  //   },
  //   {
  //     country: 'SVALBARD AND JAN MAYEN',
  //   },
  //   {
  //     country: 'SWEDEN',
  //   },
  //   {
  //     country: 'SWITZERLAND',
  //   },
  //   {
  //     country: 'TAJIKISTAN',
  //   },
  //   {
  //     country: 'TANZANIA',
  //   },
  //   {
  //     country: 'THAILAND',
  //   },
  //   {
  //     country: 'TIMOR-LESTE',
  //   },
  //   {
  //     country: 'TOGO',
  //   },
  //   {
  //     country: 'TOKELAU',
  //   },
  //   {
  //     country: 'TONGA',
  //   },
  //   {
  //     country: 'TRINIDAD AND TOBAGO',
  //   },
  //   {
  //     country: 'TUNISIA',
  //   },
  //   {
  //     country: 'TURKIYE',
  //   },
  //   {
  //     country: 'TURKMENISTAN',
  //   },
  //   {
  //     country: 'TURKS AND CAICOS ISLANDS',
  //   },
  //   {
  //     country: 'TUVALU',
  //   },
  //   {
  //     country: 'UGANDA',
  //   },
  //   {
  //     country: 'UKRAINE',
  //   },
  //   {
  //     country: 'UNITED ARAB EMIRATES',
  //   },
  //   {
  //     country: 'UNITED KINGDOM',
  //   },
  //   {
  //     country: 'UNITED STATES',
  //   },
  //   {
  //     country: 'UNITED STATES MINOR OUTLYING ISLANDS',
  //   },
  //   {
  //     country: 'URUGUAY',
  //   },
  //   {
  //     country: 'UZBEKISTAN',
  //   },
  //   {
  //     country: 'VANUATU',
  //   },
  //   {
  //     country: 'VENEZUELA',
  //   },
  //   {
  //     country: 'VIETNAM',
  //   },
  //   {
  //     country: 'VIRGIN ISLANDS, BRITISH',
  //   },
  //   {
  //     country: 'VIRGIN ISLANDS, U.S.',
  //   },
  //   {
  //     country: 'WALLIS AND FUTUNA',
  //   },
  //   {
  //     country: 'WESTERN SAHARA',
  //   },
  //   {
  //     country: 'YEMEN',
  //   },
  //   {
  //     country: 'ZAMBIA',
  //   },
  //   {
  //     country: 'ZIMBABWE',
  //   },
  // ];

  // const countriesDischarge = [
  //   {
  //     country: 'AFGHANISTAN',
  //   },
  //   {
  //     country: 'ALAND ISLANDS',
  //   },
  //   {
  //     country: 'ALBANIA',
  //   },
  //   {
  //     country: 'ALGERIA',
  //   },
  //   {
  //     country: 'AMERICAN SAMOA',
  //   },
  //   {
  //     country: 'ANDORRA',
  //   },
  //   {
  //     country: 'ANGUILLA',
  //   },
  //   {
  //     country: 'ANTARCTICA',
  //   },
  //   {
  //     country: 'ANTIGUA AND BARBUDA',
  //   },
  //   {
  //     country: 'ARGENTINA',
  //   },
  //   {
  //     country: 'ARMENIA',
  //   },
  //   {
  //     country: 'ARUBA',
  //   },
  //   {
  //     country: 'AUSTRALIA',
  //   },
  //   {
  //     country: 'AZERBAIJAN',
  //   },
  //   {
  //     country: 'BAHAMAS',
  //   },
  //   {
  //     country: 'BAHRAIN',
  //   },
  //   {
  //     country: 'BANGLADESH',
  //   },
  //   {
  //     country: 'BARBADOS',
  //   },
  //   {
  //     country: 'BELARUS',
  //   },
  //   {
  //     country: 'BELGIUM',
  //   },
  //   {
  //     country: 'BELIZE',
  //   },
  //   {
  //     country: 'BENIN',
  //   },
  //   {
  //     country: 'BERMUDA',
  //   },
  //   {
  //     country: 'BHUTAN',
  //   },
  //   {
  //     country: 'BOLIVIA',
  //   },
  //   {
  //     country: 'BONAIRE',
  //   },
  //   {
  //     country: 'BOSNIA AND HERZEGOVINA',
  //   },
  //   {
  //     country: 'BOTSWANA',
  //   },
  //   {
  //     country: 'BRAZIL',
  //   },
  //   {
  //     country: 'BRITISH INDIAN OCEAN TERRITORY',
  //   },
  //   {
  //     country: 'BRUNEI',
  //   },
  //   {
  //     country: 'BULGARIA',
  //   },
  //   {
  //     country: 'BURKINA FASO',
  //   },
  //   {
  //     country: 'BURUNDI',
  //   },
  //   {
  //     country: 'CAMBODIA',
  //   },
  //   {
  //     country: 'CAMEROON',
  //   },
  //   {
  //     country: 'CANADA',
  //   },
  //   {
  //     country: 'CAPE VERDE',
  //   },
  //   {
  //     country: 'CAYMAN ISLANDS',
  //   },
  //   {
  //     country: 'CENTRAL AFRICAN REPUBLIC',
  //   },
  //   {
  //     country: 'CHAD',
  //   },
  //   {
  //     country: 'CHILE',
  //   },
  //   {
  //     country: 'CHINA',
  //   },
  //   {
  //     country: 'CHRISTMAS ISLAND',
  //   },
  //   {
  //     country: 'COCOS (KEELING) ISLANDS',
  //   },
  //   {
  //     country: 'COLOMBIA',
  //   },
  //   {
  //     country: 'COMOROS',
  //   },
  //   {
  //     country: 'CONGO',
  //   },
  //   {
  //     country: 'COOK ISLANDS',
  //   },
  //   {
  //     country: 'COSTA RICA',
  //   },
  //   {
  //     country: 'CROATIA',
  //   },
  //   {
  //     country: 'CROSS NATIONAL REGIONS',
  //   },
  //   {
  //     country: 'CURACAO',
  //   },
  //   {
  //     country: 'CYPRUS',
  //   },
  //   {
  //     country: 'CZECH REPUBLIC',
  //   },
  //   {
  //     country: 'DENMARK',
  //   },
  //   {
  //     country: 'DJIBOUTI',
  //   },
  //   {
  //     country: 'DOMINICA',
  //   },
  //   {
  //     country: 'DOMINICAN REPUBLIC',
  //   },
  //   {
  //     country: 'ECUADOR',
  //   },
  //   {
  //     country: 'EGYPT',
  //   },
  //   {
  //     country: 'EL SALVADOR',
  //   },
  //   {
  //     country: 'EQUATORIAL GUINEA',
  //   },
  //   {
  //     country: 'ERITREA',
  //   },
  //   {
  //     country: 'ESTONIA',
  //   },
  //   {
  //     country: 'ESWATINI',
  //   },
  //   {
  //     country: 'ETHIOPIA',
  //   },
  //   {
  //     country: 'FAROE ISLANDS',
  //   },
  //   {
  //     country: 'FIJI',
  //   },
  //   {
  //     country: 'FINLAND',
  //   },
  //   {
  //     country: 'FRANCE',
  //   },
  //   {
  //     country: 'FRENCH GUIANA',
  //   },
  //   {
  //     country: 'FRENCH POLYNESIA',
  //   },
  //   {
  //     country: 'FRENCH SOUTHERN TERRITORIES',
  //   },
  //   {
  //     country: 'GABON',
  //   },
  //   {
  //     country: 'GAMBIA',
  //   },
  //   {
  //     country: 'GEORGIA',
  //   },
  //   {
  //     country: 'GERMANY',
  //   },
  //   {
  //     country: 'GHANA',
  //   },
  //   {
  //     country: 'GIBRALTAR',
  //   },
  //   {
  //     country: 'GREECE',
  //   },
  //   {
  //     country: 'GREENLAND',
  //   },
  //   {
  //     country: 'GRENADA',
  //   },
  //   {
  //     country: 'GUADELOUPE',
  //   },
  //   {
  //     country: 'GUAM',
  //   },
  //   {
  //     country: 'GUATEMALA',
  //   },
  //   {
  //     country: 'GUERNSEY',
  //   },
  //   {
  //     country: 'GUINEA',
  //   },
  //   {
  //     country: 'GUINEA-BISSAU',
  //   },
  //   {
  //     country: 'GUYANA',
  //   },
  //   {
  //     country: 'HAITI',
  //   },
  //   {
  //     country: 'HEARD AND MCDONALD ISLANDS',
  //   },
  //   {
  //     country: 'HOLY SEE (VATICAN CITY STATE)',
  //   },
  //   {
  //     country: 'HONDURAS',
  //   },
  //   {
  //     country: 'HONG KONG',
  //   },
  //   {
  //     country: 'HUNGARY',
  //   },
  //   {
  //     country: 'ICELAND',
  //   },
  //   {
  //     country: 'INDIA',
  //   },
  //   {
  //     country: 'INDONESIA',
  //   },
  //   {
  //     country: 'IRELAND',
  //   },
  //   {
  //     country: 'ISLE OF MAN',
  //   },
  //   {
  //     country: 'ISRAEL',
  //   },
  //   {
  //     country: 'ITALY',
  //   },
  //   {
  //     country: 'JAMAICA',
  //   },
  //   {
  //     country: 'JAPAN',
  //   },
  //   {
  //     country: 'JERSEY',
  //   },
  //   {
  //     country: 'JORDAN',
  //   },
  //   {
  //     country: 'KAZAKHSTAN',
  //   },
  //   {
  //     country: 'KENYA',
  //   },
  //   {
  //     country: 'KIRIBATI',
  //   },
  //   {
  //     country: 'KOREA',
  //   },
  //   {
  //     country: 'KUWAIT',
  //   },
  //   {
  //     country: 'KYRGYZSTAN',
  //   },
  //   {
  //     country: 'LAOS',
  //   },
  //   {
  //     country: 'LATVIA',
  //   },
  //   {
  //     country: 'LEBANON',
  //   },
  //   {
  //     country: 'LESOTHO',
  //   },
  //   {
  //     country: 'LIECHTENSTEIN',
  //   },
  //   {
  //     country: 'LITHUANIA',
  //   },
  //   {
  //     country: 'LUXEMBOURG',
  //   },
  //   {
  //     country: 'MACAO',
  //   },
  //   {
  //     country: 'MADAGASCAR',
  //   },
  //   {
  //     country: 'MALAWI',
  //   },
  //   {
  //     country: 'MALAYSIA',
  //   },
  //   {
  //     country: 'MALDIVES',
  //   },
  //   {
  //     country: 'MALI',
  //   },
  //   {
  //     country: 'MALTA',
  //   },
  //   {
  //     country: 'MARSHALL ISLANDS',
  //   },
  //   {
  //     country: 'MARTINIQUE',
  //   },
  //   {
  //     country: 'MAURITANIA',
  //   },
  //   {
  //     country: 'MAURITIUS',
  //   },
  //   {
  //     country: 'MAYOTTE',
  //   },
  //   {
  //     country: 'MEXICO',
  //   },
  //   {
  //     country: 'MICRONESIA, FEDERATED STATES OF',
  //   },
  //   {
  //     country: 'MOLDOVA',
  //   },
  //   {
  //     country: 'MONACO',
  //   },
  //   {
  //     country: 'MONGOLIA',
  //   },
  //   {
  //     country: 'MONTENEGRO',
  //   },
  //   {
  //     country: 'MONTSERRAT',
  //   },
  //   {
  //     country: 'MOROCCO',
  //   },
  //   {
  //     country: 'MOZAMBIQUE',
  //   },
  //   {
  //     country: 'MYANMAR',
  //   },
  //   {
  //     country: 'NAMIBIA',
  //   },
  //   {
  //     country: 'NAURU',
  //   },
  //   {
  //     country: 'NEPAL',
  //   },
  //   {
  //     country: 'NETHERLANDS',
  //   },
  //   {
  //     country: 'NEW CALEDONIA',
  //   },
  //   {
  //     country: 'NEW ZEALAND',
  //   },
  //   {
  //     country: 'NICARAGUA',
  //   },
  //   {
  //     country: 'NIGER',
  //   },
  //   {
  //     country: 'NIGERIA',
  //   },
  //   {
  //     country: 'NIUE',
  //   },
  //   {
  //     country: 'NORFOLK ISLAND',
  //   },
  //   {
  //     country: 'NORTH KOREA',
  //   },
  //   {
  //     country: 'NORTH MACEDONIA',
  //   },
  //   {
  //     country: 'NORTHERN MARIANA ISLANDS',
  //   },
  //   {
  //     country: 'NORWAY',
  //   },
  //   {
  //     country: 'OMAN',
  //   },
  //   {
  //     country: 'PAKISTAN',
  //   },
  //   {
  //     country: 'PALAU',
  //   },
  //   {
  //     country: 'PALESTINE',
  //   },
  //   {
  //     country: 'PANAMA',
  //   },
  //   {
  //     country: 'PAPUA NEW GUINEA',
  //   },
  //   {
  //     country: 'PARAGUAY',
  //   },
  //   {
  //     country: 'PERU',
  //   },
  //   {
  //     country: 'PHILIPPINES',
  //   },
  //   {
  //     country: 'PITCAIRN',
  //   },
  //   {
  //     country: 'POLAND',
  //   },
  //   {
  //     country: 'PORTUGAL',
  //   },
  //   {
  //     country: 'PUERTO RICO',
  //   },
  //   {
  //     country: 'QATAR',
  //   },
  //   {
  //     country: 'REUNION',
  //   },
  //   {
  //     country: 'ROMANIA',
  //   },
  //   {
  //     country: 'RUSSIA',
  //   },
  //   {
  //     country: 'RWANDA',
  //   },
  //   {
  //     country: 'SAINT BARTHELEMY',
  //   },
  //   {
  //     country: 'SAINT HELENA',
  //   },
  //   {
  //     country: 'SAINT KITTS AND NEVIS',
  //   },
  //   {
  //     country: 'SAINT LUCIA',
  //   },
  //   {
  //     country: 'SAINT MARTIN',
  //   },
  //   {
  //     country: 'SAINT PIERRE AND MIQUELON',
  //   },
  //   {
  //     country: 'SAINT VINCENT AND THE GRENADINES',
  //   },
  //   {
  //     country: 'SAMOA',
  //   },
  //   {
  //     country: 'SAN MARINO',
  //   },
  //   {
  //     country: 'SAO TOME AND PRINCIPE',
  //   },
  //   {
  //     country: 'SAUDI ARABIA',
  //   },
  //   {
  //     country: 'SENEGAL',
  //   },
  //   {
  //     country: 'SERBIA',
  //   },
  //   {
  //     country: 'SEYCHELLES',
  //   },
  //   {
  //     country: 'SINGAPORE',
  //   },
  //   {
  //     country: 'SINT MAARTEN (DUTCH PART)',
  //   },
  //   {
  //     country: 'SLOVAKIA',
  //   },
  //   {
  //     country: 'SLOVENIA',
  //   },
  //   {
  //     country: 'SOLOMON ISLANDS',
  //   },
  //   {
  //     country: 'SOMALIA',
  //   },
  //   {
  //     country: 'SOUTH AFRICA',
  //   },
  //   {
  //     country: 'SOUTH GEORGIA AND THE SOUTH SANDWICH ISLANDS',
  //   },
  //   {
  //     country: 'SPAIN',
  //   },
  //   {
  //     country: 'SRI LANKA',
  //   },
  //   {
  //     country: 'SURINAME',
  //   },
  //   {
  //     country: 'SVALBARD AND JAN MAYEN',
  //   },
  //   {
  //     country: 'SWEDEN',
  //   },
  //   {
  //     country: 'SWITZERLAND',
  //   },
  //   {
  //     country: 'TAJIKISTAN',
  //   },
  //   {
  //     country: 'TANZANIA',
  //   },
  //   {
  //     country: 'THAILAND',
  //   },
  //   {
  //     country: 'TIMOR-LESTE',
  //   },
  //   {
  //     country: 'TOGO',
  //   },
  //   {
  //     country: 'TOKELAU',
  //   },
  //   {
  //     country: 'TONGA',
  //   },
  //   {
  //     country: 'TRINIDAD AND TOBAGO',
  //   },
  //   {
  //     country: 'TUNISIA',
  //   },
  //   {
  //     country: 'TURKIYE',
  //   },
  //   {
  //     country: 'TURKMENISTAN',
  //   },
  //   {
  //     country: 'TURKS AND CAICOS ISLANDS',
  //   },
  //   {
  //     country: 'TUVALU',
  //   },
  //   {
  //     country: 'UGANDA',
  //   },
  //   {
  //     country: 'UKRAINE',
  //   },
  //   {
  //     country: 'UNITED ARAB EMIRATES',
  //   },
  //   {
  //     country: 'UNITED KINGDOM',
  //   },
  //   {
  //     country: 'UNITED STATES',
  //   },
  //   {
  //     country: 'UNITED STATES MINOR OUTLYING ISLANDS',
  //   },
  //   {
  //     country: 'URUGUAY',
  //   },
  //   {
  //     country: 'UZBEKISTAN',
  //   },
  //   {
  //     country: 'VANUATU',
  //   },
  //   {
  //     country: 'VENEZUELA',
  //   },
  //   {
  //     country: 'VIETNAM',
  //   },
  //   {
  //     country: 'VIRGIN ISLANDS, BRITISH',
  //   },
  //   {
  //     country: 'VIRGIN ISLANDS, U.S.',
  //   },
  //   {
  //     country: 'WALLIS AND FUTUNA',
  //   },
  //   {
  //     country: 'WESTERN SAHARA',
  //   },
  //   {
  //     country: 'YEMEN',
  //   },
  //   {
  //     country: 'ZAMBIA',
  //   },
  //   {
  //     country: 'ZIMBABWE',
  //   },
  // ];

  const formetedData = dropdownPort.map((item: any) => ({
    id: item.id,
    port: item.port,
    country: item.country,
  }));

  const formetedData1 = dropdownPort1.map((item: any) => ({
    id: item.id,
    port: item.port,
    country: item.country,
  }));

  // const addValue = (value: any) => {
  //   setCPData((prev) => [...prev, value]); // Correctly updating the state
  // };

  // const addValue1 = (value: any) => {
  //   setCPData1((prev) => [...prev, value]); // Correctly updating the state
  // };

  const addValue = (value: { id: any;[key: string]: any }) => {
    setCPData((prev) => {
      // Filter out the item with the same ID
      const updatedData = prev.filter((item) => item.id !== value.id);
      // Add the new item to the updated list
      return [...updatedData, value];
    });
  };

  const addValue1 = (value: { id: any;[key: string]: any }) => {
    setCPData1((prev) => {
      // Filter out the item with the same ID
      const updatedData = prev.filter((item) => item.id !== value.id);
      // Add the new item to the updated list
      return [...updatedData, value];
    });
  };
  /* ─────────────── Search ─────────────── */
  const handleColumnSearch = (key: string, value: string) => {
    setColumnSearch((prev) => ({
      ...prev,
      [key]: value,
    }));

    if (!value.trim()) {
      setActiveColumnFilter(null);
    }
  };

  const toggleColumnFilter = (key: string) => {
    setActiveColumnFilter((prev) => (prev === key ? null : key));
  };
  /* ─────────────── check box selection ─────────────── */
  const handleHeaderCheckboxSelection = (checked: boolean) => {
    if (checked) {
      // let vis: RowData[] = [];
      // if (tabName === 'COMPLETED')
      //   vis = mainData.filter((r) => r.status === 'COMPLETED');
      // else if (tabName === 'OPEN')
      //   vis = mainData.filter((r) => r.status === 'OPEN');
      // else if (tabName === 'FAILED')
      //   vis = mainData.filter((r) => r.status === 'FAILED');
      // else vis = mainData;
      setSelectedRows(filteredRows.map((r: any) => r.id));
      setDisable(filteredRows.length === 0);
    } else {
      setSelectedRows([]);
      setDisable(true);
    }
  };


  const handleRunBot = async () => {
    console.log(mainData, 'mainDta');
    console.log(selectedRows, 'selectedRows');
    // console.log(boNo, 'bono');
    // console.log(coNo, 'cino');
    const resp = await axios.post(
      `http://localhost:4015/api/col/getSelectedData`,
      // `http://172.20.50.183:4015/api/col/getSelectedData`,
      { ids: selectedRows }
    );
    console.log(resp.data.data, 'resp');
    let boArr = resp.data.data.map((item: any) => item.booking_number);
    let ciArr = resp.data.data.map((item: any) => item.ci_number);
    let ansNo = resp.data.data.map((item: any) => item.ans_number);
    let loadPort = resp.data.data.map((item: any) => item.loading_port);
    let loadPortCountry = resp.data.data.map((item: any) => item.country);
    let dischargePort = resp.data.data.map((item: any) => item.discharge_port);
    let dischargePortCountry = resp.data.data.map(
      (item: any) => item.country_discharge
    );
    let vesselName = resp.data.data.map((item: any) => item.vessel_name);
    let typeShip = resp.data.data.map((item: any) => item.type_of_shipment);
    let idr = resp.data.data.map((item: any) => item.idr);
    let invoiceIssueDate = resp.data.data.map(
      (item: any) => item.invoice_issue_date
    );
    let crmInvQty = resp.data.data.map((item: any) => item.crm_inv_qty);

    console.log(boArr, ciArr);

    setLoading(true);
    await axios
      // .post(`http://localhost:3020/api/gtn/runGtn`, { ids: selectedRows })
      .post(`http://localhost:4015/api/col/callGtn`, {
        // .post(`http://172.20.50.183:4015/api/col/callGtn`, {
        ids: selectedRows,
        ciNo: ciArr,
        boNo: boArr,
        ansNo: ansNo,
        loadPort: loadPort,
        loadPortCountry: loadPortCountry,
        dischargePort: dischargePort,
        dischargePortCountry: dischargePortCountry,
        vesselName: vesselName,
        typeShip: typeShip,
        idr: idr,
        invoiceIssueDate: invoiceIssueDate,
        crmInvQty: crmInvQty
      })
      .then((response: { data: any }) => {
        // Handle success
        console.log('Response:', response.data);
      })
      .catch((error: any) => {
        // Handle error
        console.error('Error:', error);
      })
      .finally(() => {
        // Set loading to false after the request is done
        setLoading(false);
        setSelectedRows([]);
        getData();
      });
  };

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  };

  const service = new INPUTservice();

  const handleFormSubmit = () => {
    console.log(formData, '-----------');
    service
      .addInputData(formData)
      .then((res) => {
        if (res) {
          message.success('Added');
          getData();
          setDrawerOpen(false);
          // Reset form data to default values after submission
          setFormData({
            ciNumber: '',
            ansNumber: '',
            bookingNumber: '',
            loadingPort: '',
            dischargePort: '',
            crmInvQty: '',
            gtnInvQty: '',
            vesselName: '',
            typeOfShipment: '',
            invoiceIssueDate: '',
            // idr: '',
            status: StatusEnum.OPEN,
          });
        }
      })
      .catch((error) => {
        console.error('Error adding data:', error);
        message.error('Failed to add data', 2);
      });
  };

  // function approveRec() {
  //   const req = new ApproveInputIdReq();
  //   req.id = selectedRows;
  //   service.updateInputGtnStatus(req).then((res) => {
  //     if (res.status) {
  //       getData();
  //       notification.success({ message: 'Status Updated' });
  //     } else {
  //       notification.error({ message: 'Error while updating' });
  //     }
  //   });
  // }

  const approveRec = async () => {
    if (!selectedRows.length) {
      notification.warning({ message: 'Select at least one row to approve' });
      return;
    }

    try {
      const req = new ApproveInputIdReq();
      req.id = selectedRows; // array of selected record IDs
      const res = await service.updateInputGtnStatus(req);

      if (res?.status) {
        notification.success({ message: 'Status Updated' });
        getData(); // refresh table data
        setSelectedRows([]); // clear selection
      } else {
        notification.error({ message: res?.message || 'Error while updating' });
      }
    } catch (err) {
      console.error('[approveRec] error:', err);
      notification.error({ message: 'Request failed' });
    }
  };

  const downloadFiles = async () => {
    setLoading1(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(selectedRows, 'selectedRows');
    const ids = selectedRows;
    if (ids.length === 0) {
      setDisable(false);
      setLoading1(false);
      return;
    }
    try {
      const item = await service.getCiData(ids);
      if (item.status) {
        console.log(item.data, 'Fetched CI data');
        for (const res of item.data) {
          const payload = { ciNumber: res.ciNumber }; // ✅ match backend
          console.log('Fetching metadata for', res.ciNumber);
          try {
            // 1️⃣ Fetch available file types (INV / PL)
            const metaResponse = await axios.post(
              `http://localhost:4015/api/col/handlePDFDownload`,
              // `http://172.20.50.183:4015/api/col/handlePDFDownload`,
              payload
            );

            console.log('Metadata response:', metaResponse.data);

            if (Array.isArray(metaResponse.data)) {
              // 2️⃣ Download each available file
              for (const file of metaResponse.data) {
                try {
                  console.log(`Downloading ${file.type} for ${res.ciNumber}`);

                  const downloadRes = await axios.post(
                    `http://localhost:4015/api/col/handlePDFDownload`,
                    // `http://172.20.50.183:4015/api/col/handlePDFDownload`,
                    { ciNumber: res.ciNumber, type: file.type },
                    { responseType: 'blob' }
                  );
                  // 3️⃣ Create a Blob for download
                  const blob = new Blob([downloadRes.data], {
                    type: 'application/pdf',
                  });
                  const downloadUrl = window.URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = downloadUrl;
                  link.download = `${res.ciNumber}_${file.type}.pdf`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  window.URL.revokeObjectURL(downloadUrl);
                } catch (err) {
                  console.error(
                    `❌ Error downloading ${file.type} for ${res.ciNumber}:`,
                    err
                  );
                }
              }
            }
          } catch (err) {
            console.error('❌ Error fetching file metadata:', err);
          }
          // Optional delay between downloads
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
    } catch (err) {
      console.error('❌ Error fetching CI data:', err);
    } finally {
      setDisable(false);
      setSelectedRows([]);
      setLoading1(false);
    }
  };

  const handleChange = (event: React.ChangeEvent<{}>, newValue: StatusEnum) => {
    setValue(newValue);
    setTabName(newValue);
  };

  // const downloadFile = () => {
  //   const fileName = 'GAP-GTN ( INPUT FILE ).xlsx'; // Updated file name
  //   const fileUrl = `/downloads/${encodeURIComponent(fileName)}`;
  //   window.location.href = fileUrl;
  // };
  // const downloadFile = async () => {
  //   try {
  //     const fileName = 'GAP-GTN ( INPUT FILE ).xlsx'; // Updated file name

  //     const response = await axios.post(
  //       // `http://localhost:3020/api/gtn/`,
  //       'http://172.20.50.183:3020/api/gtn',
  //       { fileName },
  //       {
  //         responseType: 'blob', // Important: get the response as a binary blob
  //       }
  //     );

  //     // Create a new Blob object using the response data
  //     const blob = new Blob([response.data], {
  //       type: response.headers['content-type'],
  //     });

  //     // Create a link element, set its href to the Blob URL, and trigger a click to download the file
  //     const link = document.createElement('a');
  //     const url = window.URL.createObjectURL(blob);
  //     link.href = url;
  //     link.setAttribute('download', fileName); // Set the file name
  //     document.body.appendChild(link);
  //     link.click();

  //     // Clean up and remove the link
  //     link.parentNode.removeChild(link);
  //     window.URL.revokeObjectURL(url);
  //   } catch (error) {
  //     console.error('Error downloading file:', error);
  //   }
  // };

  const DeleteData = () => {
    console.log(selectedRows, 'selectedRows');
    const ids = selectedRows;
    service.deleteSelectedCheckData(ids).then((item: { status: any }) => {
      if (item.status) {
        getData();
        setDisable(true);
      }
    });
  };

  const handleDownload = async () => {
    try {
      const response = await axios.post(
        'http://localhost:4015/api/col/downloadFileExcel',
        // 'http://172.20.50.183:4015/api/col/downloadFileExcel',
        {},
        {
          // const response = await axios.post('http://172.20.50.183:4015/api/col/downloadFileExcel', {}, {
          responseType: 'blob',
        }
      );

      console.log(response, 'hvjkbkkk');

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'COLUMBIA-GTN.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      message.error('Download failed');
    }
  };

  // const handleFileUpload = async () => {
  //   if (!selectedFile) {
  //     message.error('Please select a file');
  //     return;
  //   }
  //   const fd = new FormData();
  //   fd.append('file', selectedFile);
  //   try {
  //     setFileUploading(true);
  //     const res = await service.saveExcelValuesToInput(fd);
  //     setFileUploading(false);
  //     if (res.status) {
  //       message.success('File uploaded successfully');
  //       setFileUploadDrawerOpen(false);
  //       getData();
  //     } else
  //       message.error({
  //         content: (
  //           <div style={{ whiteSpace: 'pre-line' }}>
  //             {res.internalMessage || 'File upload failed'}
  //           </div>
  //         ),
  //         duration: 5,
  //       });
  //   } catch {
  //     setFileUploading(false);
  //     message.error('An error occurred');
  //   }
  // };
  const handleFileUpload = async () => {
    if (!selectedFile) {
      message.error('Please select a file');
      return;
    }

    const fd = new FormData();
    fd.append('file', selectedFile);

    try {
      setFileUploading(true);

      const res = await service.saveExcelValuesToInput(fd);

      setFileUploading(false);

      // ======================================================
      // SUCCESS RESPONSE
      // ======================================================

      if (res.status) {

        // ✅ If duplicate records exist
        if (
          res.internalMessage &&
          res.internalMessage.includes('already exists')
        ) {
          notification.warning({
            message: 'Duplicate Records Found',
            description: (
              <div
                style={{
                  whiteSpace: 'pre-line',
                  maxHeight: 300,
                  overflowY: 'auto',
                  paddingRight: 6,
                }}
              >
                {res.internalMessage}
              </div>
            ),
            duration: 8,
            placement: 'topRight',
          });
        } else {

          // ✅ Normal success message
          message.success(
            res.internalMessage || 'File uploaded successfully'
          );
        }

        setFileUploadDrawerOpen(false);

        setSelectedFile(null);

        getData();
      }

      // ======================================================
      // FAILED RESPONSE
      // ======================================================

      else {
        message.error({
          content: (
            <div style={{ whiteSpace: 'pre-line' }}>
              {res.internalMessage || 'File upload failed'}
            </div>
          ),
          duration: 5,
        });
      }

    } catch (err) {

      console.error(err);

      setFileUploading(false);

      message.error('An error occurred while uploading the file');
    }
  };
  /* ─────────────── Tab change ─────────────── */
  const handleChange = (key: string) => {
    setValue(key as StatusEnum);
    setTabName(key);
    setColumnSearch({});
    setActiveColumnFilter(null);
    setDateRange(null);
    setHasDateSearched(false);
    if (key !== StatusEnum.COMPLETED) {
      setCiSearchInput('');
      setSearchedCiNumbers([]);
      setHasSearched(false);
    }
  };

  const handleCiSearch = () => {
    const parsed = ciSearchInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    setSearchedCiNumbers(parsed);
    setHasSearched(true);
  };
  const handleCiSearchClear = () => {
    setCiSearchInput('');
    setSearchedCiNumbers([]);
    setHasSearched(false);
  };

  /* ─────────────── Form submit ─────────────── */
  const handleFormSubmit = () => {
    service
      .addInputData(formData)
      .then((res) => {
        if (res) {
          message.success('Record added');
          getData();
          setDrawerOpen(false);
          setFormData({
            ciNumber: '',
            ansNumber: '',
            bookingNumber: '',
            loadingPort: '',
            dischargePort: '',
            crmInvQty: '',
            gtnInvQty: '',
            vesselName: '',
            typeOfShipment: '',
            invoiceIssueDate: '',
            status: StatusEnum.OPEN,
          });
        }
      })
      .catch(() => message.error('Failed to add data'));
  };

  const getDateStr = (r: any): string => {
    const raw = r.completed_at || '';
    return String(raw);
  };

  // const filteredRows = useMemo(() => {
  //   if (value === StatusEnum.COMPLETED) {
  //     // ✅ If searched, show ONLY the searched records
  //     if (hasSearched && searchedCiNumbers.length > 0) {
  //       return mainData.filter(
  //         (r) =>
  //           r.status === StatusEnum.COMPLETED &&
  //           searchedCiNumbers.some(
  //             (ci) => (r as any).ci_number?.toLowerCase() === ci.toLowerCase()
  //           )
  //       );
  //     }
  //     // Default (no search): show only today's completed records
  //     return mainData.filter(
  //       (r) =>
  //         r.status === StatusEnum.COMPLETED &&
  //         String((r as any).completed_at || '').startsWith(todayStr)
  //     );
  //   }
  //   return mainData.filter((r) => r.status === value);
  // }, [mainData, value, searchedCiNumbers, hasSearched, todayStr]);

  const filteredRows = useMemo(() => {
    let rows: RowData[] = [];

    // Existing tab filtering
    if (value === StatusEnum.COMPLETED) {
      const completedRows = mainData.filter(
        (r) => r.status === StatusEnum.COMPLETED
      );

      if (hasSearched && searchedCiNumbers.length > 0) {
        rows = mainData.filter(
          (r) =>
            r.status === StatusEnum.COMPLETED &&
            searchedCiNumbers.some(
              (ci) => (r as any).ci_number?.toLowerCase() === ci.toLowerCase()
            )
        );
      } else if (hasDateSearched && dateRange) {
        const [start, end] = dateRange;
        rows = completedRows.filter((r) => {
          const completedAt = (r as any).completed_at;
          if (!completedAt) return false;
          const d = dayjs(completedAt);
          return (
            d.isAfter(start.startOf('day').subtract(1, 'ms')) &&
            d.isBefore(end.endOf('day').add(1, 'ms'))
          );
        });
      } else {
        rows = mainData.filter(
          (r) =>
            r.status === StatusEnum.COMPLETED &&
            String((r as any).completed_at || '').startsWith(todayStr)
        );
      }
    } else {
      rows = mainData.filter((r) => r.status === value);
    }

    // ✅ Column search filter
    rows = rows.filter((row) =>
      Object.entries(columnSearch).every(([key, searchValue]) => {
        if (!searchValue) return true;

        const fieldValue = String((row as any)[key] || '')
          .toLowerCase()
          .trim();

        return fieldValue.includes(searchValue.toLowerCase().trim());
      })
    );

    return rows;
  }, [
    mainData,
    value,
    searchedCiNumbers,
    hasSearched,
    todayStr,
    columnSearch,
    dateRange,
    hasDateSearched,
  ]);

  /* ─────────────── Row selection state ─────────────── */
  const currentTabRows = filteredRows;
  const allSelected =
    currentTabRows.length > 0 && selectedRows.length === currentTabRows.length;
  const someSelected =
    selectedRows.length > 0 && selectedRows.length < currentTabRows.length;

  /* ══════════════════════════════════════════════════════════════════════
     Columns
  ══════════════════════════════════════════════════════════════════════ */
  const getColumnHeader = (title: string, key: string) => {
    const isActive = activeColumnFilter === key;

    return (
      <div style={{ textAlign: 'center' }}>
        {/* Title + search icon inline */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 6,
            fontWeight: 600,
          }}
        >
          {title}

          <span
            style={{
              cursor: 'pointer',
              fontSize: 12,
              color: isActive ? '#1677ff' : '#999',
            }}
            onClick={() => toggleColumnFilter(key)}
          >
            🔍
          </span>
        </div>

        {/* Input only when active */}
        {isActive && (
          <Input
            size="small"
            autoFocus
            value={columnSearch[key] || ''}
            onChange={(e) => handleColumnSearch(key, e.target.value)}
            placeholder="Search..."
            style={{
              marginTop: 6,
              width: 110,
              textAlign: 'center',
              borderRadius: 6,
            }}
          />
        )}
      </div>
    );
  };

  const baseColumns: ColumnsType<any> = [
    {
      title: (
        <Checkbox
          checked={allSelected}
          indeterminate={someSelected}
          onChange={(e) => handleHeaderCheckboxSelection(e.target.checked)}
        />
      ),
      key: 'select',
      width: 50,
      fixed: 'left',
      render: (_: any, record: any) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={() => handleRowSelection(record.id)}
        // disabled={record.freeze_status === 'FREEZE'}
        />
      ),
    },
    // {
    //   title: '#Slno',
    //   dataIndex: 'sNo',
    //   key: 'sNo',
    //   width: 55,
    //   fixed: 'left',
    //   render: (v: number) => (
    //     <Text style={{ color: '#8c8c8c', fontSize: 12 }}>{v}</Text>
    //   ),
    // },
    {
      title: '#Slno',
      key: 'sNo',
      width: 55,
      fixed: 'left',
      render: (_: any, __: any, index: number) => (
        <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
          {(currentPage - 1) * pageSize + index + 1}
        </Text>
      ),
    },
    // {
    //   title: 'CI Number',
    //   dataIndex: 'ci_number',
    //   key: 'ci_number',
    //   width: 140,
    //   render: (v: string) => (
    //     <Text
    //       strong
    //       style={{ color: '#1677ff', fontFamily: 'monospace', fontSize: 13 }}
    //     >
    //       {v}
    //     </Text>
    //   ),
    // },
    {
      title: getColumnHeader('CI Number', 'ci_number'),
      dataIndex: 'ci_number',
      key: 'ci_number',
      width: 140,
      align: 'center',
      render: (v: string) => (
        <Text strong style={{ color: '#1677ff' }}>
          {v}
        </Text>
      ),
    },
    // {
    //   title: 'ASN Number',
    //   dataIndex: 'ans_number',
    //   key: 'ans_number',
    //   width: 130,
    //   render: (v: string) => (
    //     <Text style={{ fontFamily: 'monospace', fontSize: 13 }}>{v}</Text>
    //   ),
    // },
    {
      title: getColumnHeader('ASN Number', 'ans_number'),
      dataIndex: 'ans_number',
      key: 'ans_number',
      width: 130,
      align: 'center',
    },
    // {
    //   title: 'Booking No.',
    //   dataIndex: 'booking_number',
    //   key: 'booking_number',
    //   width: 130,
    //   render: (v: string) => (
    //     <Text style={{ fontFamily: 'monospace', fontSize: 13 }}>{v}</Text>
    //   ),
    // },
    {
      title: getColumnHeader('Booking No.', 'booking_number'),
      dataIndex: 'booking_number',
      key: 'booking_number',
      width: 130,
      align: 'center',
    },
    {
      title: 'Vessel Name',
      dataIndex: 'vessel_name',
      key: 'vessel_name',
      width: 140,
    },
    {
      title: 'Shipment Type',
      dataIndex: 'type_of_shipment',
      key: 'type_of_shipment',
      width: 130,
      render: (v: string) =>
        v ? <Tag style={{ borderRadius: 20, fontSize: 11 }}>{v}</Tag> : null,
    },
    {
      title: 'Invoice Date',
      dataIndex: 'invoice_issue_date',
      key: 'invoice_issue_date',
      width: 120,
      render: (v: string) =>
        v ? (
          <Text
            style={{
              fontSize: 13,
              color: 'inherit', // fixes dark mode
            }}
          >
            {v.split('T')[0]}
          </Text>
        ) : null,
    },
    {
      title: 'Loading Port',
      dataIndex: 'loading_port',
      key: 'loading_port',
      width: 130,
      render: (v: string) =>
        v ? (
          <Tag color="geekblue" style={{ borderRadius: 20, fontSize: 11 }}>
            {v}
          </Tag>
        ) : null,
    },
    {
      title: 'Discharge Port',
      dataIndex: 'discharge_port',
      key: 'discharge_port',
      width: 130,
      render: (v: string) =>
        v ? (
          <Tag color="purple" style={{ borderRadius: 20, fontSize: 11 }}>
            {v}
          </Tag>
        ) : null,
    },
    // {
    //   title: 'CRM Inv Qty',
    //   dataIndex: 'crm_inv_qty',
    //   key: 'crm_inv_qty',
    //   width: 110,
    //   align: 'right' as const,
    //   render: (v: string) => (
    //     <Text strong style={{ fontFamily: 'monospace' }}>
    //       {v}
    //     </Text>
    //   ),
    // },
    {
      title: 'CRM Inv Qty',
      dataIndex: 'crm_inv_qty',
      key: 'crm_inv_qty',
      width: 110,
      align: 'right' as const,
      render: (v: string) => (
        <Text
          strong
          style={{
            fontFamily: 'monospace',
            color: 'inherit', // fixes dark mode
          }}
        >
          {v}
        </Text>
      ),
    },
  ];

  // const gtnQtyColumn: any = {
  //   title: 'GTN Inv Qty',
  //   dataIndex: 'gtn_inv_qty',
  //   key: 'gtn_inv_qty',
  //   width: 110,
  //   align: 'right',
  //   render: (v: string) => (
  //     <Text strong style={{ fontFamily: 'monospace', color: '#389e0d' }}>
  //       {v}
  //     </Text>
  //   ),
  // };

  // const remarksColumn: any = {
  //   title: 'Remarks',
  //   dataIndex: 'remarks',
  //   key: 'remarks',
  //   width: 160,
  //   render: (v: string) =>
  //     v && v !== 'null' ? (
  //       <Tooltip title={v}>
  //         <Text ellipsis style={{ maxWidth: 140, fontSize: 12 }}>
  //           {v}
  //         </Text>
  //       </Tooltip>
  //     ) : (
  //       '-'
  //     ),
  // };
  const gtnQtyColumn: any = {
    title: 'GTN Inv Qty',
    dataIndex: 'gtn_inv_qty',
    key: 'gtn_inv_qty',
    width: 110,
    align: 'right',
    render: (v: string) => (
      <Text
        strong
        style={{
          fontFamily: 'monospace',
          color: '#52c41a', // brighter green for dark mode
        }}
      >
        {v}
      </Text>
    ),
  };

  const remarksColumn: any = {
    title: 'Remarks',
    dataIndex: 'remarks',
    key: 'remarks',
    width: 160,
    render: (v: string) =>
      v && v !== 'null' ? (
        <Tooltip title={v}>
          <Text
            ellipsis
            style={{
              maxWidth: 140,
              fontSize: 12,
              color: 'inherit', // fixes dark mode black text
            }}
          >
            {v}
          </Text>
        </Tooltip>
      ) : (
        <Text style={{ color: 'inherit' }}>-</Text>
      ),
  };
  const openActionColumn: any = {
    title: '',
    key: 'action',
    width: 60,
    fixed: 'right',
    render: (_: any, record: any) => (
      <Tooltip title="Delete">
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          size="small"
          onClick={() => handleDelete1(record.id)}
        />
      </Tooltip>
    ),
  };

  const failedActionColumn: any = {
    title: '',
    key: 'action',
    width: 60,
    fixed: 'right',
    render: (_: any, record: any) => (
      <Tooltip title="Delete">
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          size="small"
          onClick={() => handleDelete(record.id)}
        />
      </Tooltip>
    ),
  };

  const getColumns = () => {
    if (value === StatusEnum.OPEN) return [...baseColumns, openActionColumn];
    if (value === StatusEnum.FAILED)
      return [...baseColumns, remarksColumn, failedActionColumn];
    return [...baseColumns, gtnQtyColumn, remarksColumn];
  };

  /* ══════════════════════════════════════════════════════════════════════
     Status badge tag
  ══════════════════════════════════════════════════════════════════════ */
  const StatusBadge = ({ status }: { status: string }) => {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.OPEN;
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontWeight: 600,
          color: cfg.color,
          fontSize: 13,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: cfg.dot,
            display: 'inline-block',
          }}
        />
        {status}
      </span>
    );
  };

  /* ─────────────────── Toolbar buttons ─────────────────── */
  const showDownload = value !== StatusEnum.FAILED && value !== StatusEnum.OPEN;
  const showApprove =
    value !== StatusEnum.COMPLETED && value !== StatusEnum.OPEN;
  const showSaveRunCreate =
    value !== StatusEnum.COMPLETED && value !== StatusEnum.FAILED;

  /* ══════════════════════════════════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════════════════════════════════ */
  return (
    <>
      <Card sx={{ padding: 2, boxShadow: 20, marginBottom: 2, height: 'auto', }}>
        <CardHeader
          sx={{
            backgroundColor: '#5584AC',
            borderBottom: '2px solid #ccc',
            textAlign: 'left',
            paddingTop: '10px',
            paddingBottom: '10px',
          }}
          title={
            <Typography
              variant="h4"
              component="h2"
              fontWeight="bold"
              gutterBottom
              fontStyle="italic"
            >
              Columbia
            </Typography>
          }
          action={
            <Button
              aria-label="upload file"
              onClick={handleFileUploadDrawerToggle}
              variant="contained"
              sx={{
                display: 'flex',
                alignItems: 'center',
                marginTop: 2,
                marginBottom: 3,
              }}
            >
              Upload
              <UploadFileIcon />
            </Button>
          </div>

          {/* Tab bar + action buttons */}
          <div
            style={{
              padding: '0 20px',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#fff',
            }}
          >
            <Tabs
              activeKey={value}
              onChange={handleChange}
              className="columbia-tab"
              style={{ flex: 1 }}
              items={tabItems.map((tab) => {
                const cfg = STATUS_CONFIG[tab.key];
                return {
                  key: tab.key,
                  label: (
                    <span
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <span>{tab.label}</span>
                      <Badge
                        count={tab.count}
                        showZero
                        overflowCount={999999}

                        style={{
                          backgroundColor:
                            value === tab.key ? cfg.dot : '#e5e7eb',
                          color: value === tab.key ? '#fff' : '#6b7280',
                          fontSize: 11,
                          fontWeight: 700,
                          boxShadow: 'none',
                        }}
                      />
                    </span>
                  ),
                };
              })}
            />

            {/* Action buttons */}
            <Space size={8} style={{ paddingBottom: 12, flexShrink: 0 }}>
              {showDownload && (
                <>
                  <Button
                    icon={<DownloadOutlined />}
                    onClick={exportToExcel}
                    disabled={filteredRows.length === 0}
                    style={{
                      borderRadius: 8,
                      fontWeight: 600,
                      borderColor: '#389e0d',
                      color: '#389e0d',
                    }}
                  >
                    Export Excel
                  </Button>
                  <Button
                    icon={
                      loading1 ? <Spin size="small" /> : <DownloadOutlined />
                    }
                    onClick={downloadFiles}
                    disabled={disabled || loading1}
                    style={{ borderRadius: 8, fontWeight: 600 }}
                  >
                    Download
                  </Button>
                  {/* 
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      onClick={DeleteData}
                      style={{ borderRadius: 8, fontWeight: 600 }}
                    >
                      Delete
                    </Button> 
                    */}
                </>
              )}

              {showApprove && (
                <Button
                  icon={<CheckCircleOutlined />}
                  onClick={approveRec}
                  style={{
                    borderRadius: 8,
                    fontWeight: 600,
                    borderColor: '#faad14',
                    color: '#faad14',
                  }}
                >
                  Approve
                </Button>
              )}

              {showSaveRunCreate && (
                <>
                  {/* <Button
                    icon={<SaveOutlined />}
                    onClick={savePortAndCountryData}
                    style={{
                      borderRadius: 8,
                      fontWeight: 600,
                      borderColor: '#ff4d4f',
                      color: '#ff4d4f',
                    }}
                  >
                    Save
                  </Button> */}
                  <Button
                    icon={<PlusOutlined />}
                    onClick={() => setDrawerOpen(true)}
                    style={{
                      borderRadius: 8,
                      fontWeight: 600,
                      borderColor: '#52c41a',
                      color: '#52c41a',
                    }}
                  >
                    Create
                  </Button>
                  <Button
                    type="primary"
                    icon={
                      loading ? <Spin size="small" /> : <PlayCircleOutlined />
                    }
                    onClick={handleRunBot}
                    disabled={loading}
                    style={{
                      borderRadius: 8,
                      fontWeight: 600,
                      background: '#1677ff',
                    }}
                  >
                    Run
                  </Button>
                </>
              )}
            </Space>
          </div>

          {/* CI Search panel (COMPLETED tab only) */}
          {value === StatusEnum.COMPLETED && (
            <div
              style={{
                padding: '16px 24px',
                background: '#fafafa',
                borderBottom: '1px solid #f0f0f0',
              }}
            >
              <Row gutter={24} align="top">
                {/* ── Left: CI Number Search ── */}
                <Col flex="1">
                  <div
                    style={{
                      background: '#fff',
                      border: '1px solid #e8e8e8',
                      borderRadius: 10,
                      padding: '14px 16px',
                    }}
                  >
                    <Text
                      strong
                      style={{
                        display: 'block',
                        marginBottom: 4,
                        fontSize: 18,
                      }}
                    >
                      🔍 Search by CI Number
                    </Text>
                    <Text
                      type="secondary"
                      style={{
                        fontSize: 13,
                        display: 'block',
                        marginBottom: 8,
                      }}
                    >
                      Enter one or more CI Numbers separated by commas or new
                      lines
                    </Text>
                    <TextArea
                      rows={1}
                      placeholder={`e.g.\n3425034084, 3425034085`}
                      value={ciSearchInput}
                      onChange={(e) => {
                        setCiSearchInput(e.target.value);
                        // clear date range if user starts typing CI
                        if (e.target.value) {
                          setDateRange(null);
                          setHasDateSearched(false);
                        }
                      }}
                      style={{
                        // width: 180,
                        resize: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        padding: '4px 8px',
                        minHeight: 38,
                      }}
                    />
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <Button
                        type="primary"
                        icon={<SearchOutlined />}
                        onClick={handleCiSearch}
                        disabled={!ciSearchInput.trim()}
                        style={{ borderRadius: 8, flex: 1, fontWeight: 600 }}
                      >
                        Search
                      </Button>
                      <Button
                        icon={<ClearOutlined />}
                        onClick={handleCiSearchClear}
                        disabled={!hasSearched}
                        style={{ borderRadius: 8, fontWeight: 600 }}
                      >
                        Clear
                      </Button>
                    </div>
                    {hasSearched && (
                      <div
                        style={{
                          marginTop: 8,
                          padding: '6px 10px',
                          background: '#e6f4ff',
                          borderRadius: 6,
                          fontSize: 12,
                          color: '#1677ff',
                          fontWeight: 600,
                        }}
                      >
                        {filteredRows.length} result
                        {filteredRows.length !== 1 ? 's' : ''} for{' '}
                        {searchedCiNumbers.length} CI number
                        {searchedCiNumbers.length !== 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </Col>

                {/* ── Right: Date Range Search ── */}
                <Col flex="1">
                  <div
                    style={{
                      background: '#fff',
                      border: '1px solid #e8e8e8',
                      borderRadius: 10,
                      padding: '14px 16px',
                    }}
                  >
                    <Text
                      strong
                      style={{
                        display: 'block',
                        marginBottom: 4,
                        fontSize: 18,
                      }}
                    >
                      📅 Search by Date Range
                    </Text>
                    <Text
                      type="secondary"
                      style={{
                        fontSize: 13,
                        display: 'block',
                        marginBottom: 8,
                      }}
                    >
                      select the date
                    </Text>
                    <RangePicker
                      style={{ width: '100%', borderRadius: 8 }}
                      value={dateRange}
                      onChange={(vals) => {
                        setDateRange(vals as [Dayjs, Dayjs] | null);
                        setHasDateSearched(false);
                        // clear CI search if user picks dates
                        if (vals) {
                          setCiSearchInput('');
                          setSearchedCiNumbers([]);
                          setHasSearched(false);
                        }
                      }}
                      allowClear
                      format="YYYY-MM-DD"
                    />
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <Button
                        type="primary"
                        icon={<SearchOutlined />}
                        onClick={handleDateSearch}
                        disabled={!dateRange}
                        style={{ borderRadius: 8, flex: 1, fontWeight: 600 }}
                      >
                        Search
                      </Button>
                      <Button
                        icon={<ClearOutlined />}
                        onClick={handleDateClear}
                        disabled={!hasDateSearched}
                        style={{ borderRadius: 8, fontWeight: 600 }}
                      >
                        Clear
                      </Button>
                    </div>
                    {hasDateSearched && dateRange && (
                      <div
                        style={{
                          marginTop: 8,
                          padding: '6px 10px',
                          background: '#f6ffed',
                          borderRadius: 6,
                          fontSize: 12,
                          color: '#389e0d',
                          fontWeight: 600,
                        }}
                      >
                        {filteredRows.length} record
                        {filteredRows.length !== 1 ? 's' : ''} from{' '}
                        {dateRange[0].format('MMM D')} →{' '}
                        {dateRange[1].format('MMM D, YYYY')}
                      </div>
                    )}
                  </div>
                </Col>
              </Row>
            </div>
          )}

          {/* Empty state for COMPLETED before search */}
          {/* {value === StatusEnum.COMPLETED && !hasSearched ? (
            <div style={{ padding: '60px 0', textAlign: 'center' }}>
              <Empty
                image={<span style={{ fontSize: 56 }}>🔍</span>}
                description={
                  <div>
                    <Text
                      strong
                      style={{
                        fontSize: 16,
                        display: 'block',
                        marginBottom: 4,
                      }}
                    >
                      Search to view completed records
                    </Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      Enter one or more CI Numbers above and click Search
                    </Text>
                  </div>
                }
              />
            </div>
          ) : (
            (value !== StatusEnum.COMPLETED || hasSearched) && ( */}
          <div className="columbia-table">
            <Table
              dataSource={filteredRows}
              columns={getColumns()}
              rowKey="id"
              scroll={{ x: 'max-content' }}
              pagination={{
                current: currentPage,
                pageSize,
                onChange: (p, ps) => {
                  setPage(p);
                  setPageSize(ps);
                },
                pageSizeOptions: ['10', '30', '50', '70', '100'],
                showSizeChanger: true,
                showTotal: (total, range) => (
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Showing {range[0]}–{range[1]} of <strong>{total}</strong>{' '}
                    records
                  </Text>
                ),
                style: { padding: '12px 20px' },
              }}
              rowClassName={(record: any) =>
                record.frezze === 'FREZZE' ? 'frozen-row' : ''
              }
              size="middle"
              style={{ borderRadius: 0 }}
            />
          </div>
          {/* )
          )} */}
        </Card>
      </div>

      {/* ═══════════════════ Create record drawer ═══════════════════ */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PlusOutlined style={{ color: '#1677ff' }} />
            <span style={{ fontWeight: 700, fontSize: 15 }}>
              Add New Shipment Line
            </span>
          </div>
        }
        placement="right"
        width={500}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        bodyStyle={{ paddingTop: 8 }}
      >
        <Form layout="vertical" style={{ fontFamily: 'inherit' }}>
          {[
            { name: 'ciNumber', label: 'CI Number' },
            { name: 'ansNumber', label: 'ASN Number' },
            { name: 'bookingNumber', label: 'Booking Number' },
            { name: 'vesselName', label: 'Vessel Name' },
            { name: 'typeOfShipment', label: 'Type of Shipment' },
          ].map((f) => (
            <Form.Item
              key={f.name}
              label={<Text strong>{f.label}</Text>}
              style={{ marginBottom: 14 }}
            >
              <Input
                value={(formData as any)[f.name]}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, [f.name]: e.target.value }))
                }
                style={{ borderRadius: 8 }}
              />
            </Form.Item>
          ))}

          <Form.Item
            label={<Text strong>Invoice Issue Date</Text>}
            style={{ marginBottom: 14 }}
          >
            <Input
              type="date"
              value={formData.invoiceIssueDate || ''}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
              InputLabelProps={{ shrink: true, style: { color: 'inherit' } }}
              InputProps={{ style: { color: 'inherit' } }}
            />
            <TextField
              name="loadingPort"
              label="Loading Port (City Code)"
              value={formData.loadingPort}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
              InputLabelProps={{ style: { color: 'inherit' } }}
              InputProps={{ style: { color: 'inherit' } }}
            />
            <TextField
              name="dischargePort"
              label="Discharge Port (City Code)"
              value={formData.dischargePort}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
              InputLabelProps={{ style: { color: 'inherit' } }}
              InputProps={{ style: { color: 'inherit' } }}
            />
            {/* CRM Inv Qty */}
            <TextField
              name="crmInvQty"
              label="CRM Inv Qty"
              value={formData.crmInvQty}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
              InputLabelProps={{ style: { color: 'inherit' } }}
              InputProps={{ style: { color: 'inherit' } }}
            />

            {/* <TextField
              name="idr"
              label="IDR"
              value={formData.idr}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
              InputLabelProps={{ style: { color: 'inherit' } }}
              InputProps={{ style: { color: 'inherit' } }}
            /> */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleFormSubmit}
              >
                Save
              </Button>
            </Box>
          </form>
        </Box>
      </Drawer>

      <Drawer
        anchor="right"
        open={fileUploadDrawerOpen}
        onClose={handleFileUploadDrawerToggle}
      >
        <Box sx={{ width: 400, p: 2, mt: 7 }}>
          {' '}
          {/* Added mt: 4 to move it down */}
          <Typography variant="h6">Upload File</Typography>
          <Button variant="contained" onClick={handleDownload} color="primary">
            Download Input Format Excel
          </Button>
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileChange}
            style={{ marginBottom: '16px' }}
          />
          <Button
            onClick={handleFileUpload}
            variant="contained"
            color="primary"
            fullWidth
            disabled={loading}
          >
            Upload
          </Button>
        </Box>
      </Drawer>
    </>
  );
};

export default InputData;
