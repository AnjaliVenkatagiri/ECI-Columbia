import React, { useEffect, useState } from 'react';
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
import './input.css';

interface RowData {
  id: number;
  ciNumber: string;
  ansNumber: string;
  bookingNumber: string;
  loadingPort: string;
  dischargePort: string;
  vesselName: string;
  typeOfShipment: string;
  idr: string;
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
  const [loading1, setLoading1] = useState<boolean>(false);
  const [fileUploadDrawerOpen, setFileUploadDrawerOpen] =
    useState<boolean>(false);
  const [formData, setFormData] = useState<FormData>({
    ciNumber: '',
    ansNumber: '',
    bookingNumber: '',
    loadingPort: '',
    dischargePort: '',
    vesselName: '',
    typeOfShipment: '',
    idr: '',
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
          message.error(res.internalMessage || 'File upload failed');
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

  const countriesLoading = [
    {
      country: 'AFGHANISTAN',
    },
    {
      country: 'ALAND ISLANDS',
    },
    {
      country: 'ALBANIA',
    },
    {
      country: 'ALGERIA',
    },
    {
      country: 'AMERICAN SAMOA',
    },
    {
      country: 'ANDORRA',
    },
    {
      country: 'ANGUILLA',
    },
    {
      country: 'ANTARCTICA',
    },
    {
      country: 'ANTIGUA AND BARBUDA',
    },
    {
      country: 'ARGENTINA',
    },
    {
      country: 'ARMENIA',
    },
    {
      country: 'ARUBA',
    },
    {
      country: 'AUSTRALIA',
    },
    {
      country: 'AZERBAIJAN',
    },
    {
      country: 'BAHAMAS',
    },
    {
      country: 'BAHRAIN',
    },
    {
      country: 'BANGLADESH',
    },
    {
      country: 'BARBADOS',
    },
    {
      country: 'BELARUS',
    },
    {
      country: 'BELGIUM',
    },
    {
      country: 'BELIZE',
    },
    {
      country: 'BENIN',
    },
    {
      country: 'BERMUDA',
    },
    {
      country: 'BHUTAN',
    },
    {
      country: 'BOLIVIA',
    },
    {
      country: 'BONAIRE',
    },
    {
      country: 'BOSNIA AND HERZEGOVINA',
    },
    {
      country: 'BOTSWANA',
    },
    {
      country: 'BRAZIL',
    },
    {
      country: 'BRITISH INDIAN OCEAN TERRITORY',
    },
    {
      country: 'BRUNEI',
    },
    {
      country: 'BULGARIA',
    },
    {
      country: 'BURKINA FASO',
    },
    {
      country: 'BURUNDI',
    },
    {
      country: 'CAMBODIA',
    },
    {
      country: 'CAMEROON',
    },
    {
      country: 'CANADA',
    },
    {
      country: 'CAPE VERDE',
    },
    {
      country: 'CAYMAN ISLANDS',
    },
    {
      country: 'CENTRAL AFRICAN REPUBLIC',
    },
    {
      country: 'CHAD',
    },
    {
      country: 'CHILE',
    },
    {
      country: 'CHINA',
    },
    {
      country: 'CHRISTMAS ISLAND',
    },
    {
      country: 'COCOS (KEELING) ISLANDS',
    },
    {
      country: 'COLOMBIA',
    },
    {
      country: 'COMOROS',
    },
    {
      country: 'CONGO',
    },
    {
      country: 'COOK ISLANDS',
    },
    {
      country: 'COSTA RICA',
    },
    {
      country: 'CROATIA',
    },
    {
      country: 'CROSS NATIONAL REGIONS',
    },
    {
      country: 'CURACAO',
    },
    {
      country: 'CYPRUS',
    },
    {
      country: 'CZECH REPUBLIC',
    },
    {
      country: 'DENMARK',
    },
    {
      country: 'DJIBOUTI',
    },
    {
      country: 'DOMINICA',
    },
    {
      country: 'DOMINICAN REPUBLIC',
    },
    {
      country: 'ECUADOR',
    },
    {
      country: 'EGYPT',
    },
    {
      country: 'EL SALVADOR',
    },
    {
      country: 'EQUATORIAL GUINEA',
    },
    {
      country: 'ERITREA',
    },
    {
      country: 'ESTONIA',
    },
    {
      country: 'ESWATINI',
    },
    {
      country: 'ETHIOPIA',
    },
    {
      country: 'FAROE ISLANDS',
    },
    {
      country: 'FIJI',
    },
    {
      country: 'FINLAND',
    },
    {
      country: 'FRANCE',
    },
    {
      country: 'FRENCH GUIANA',
    },
    {
      country: 'FRENCH POLYNESIA',
    },
    {
      country: 'FRENCH SOUTHERN TERRITORIES',
    },
    {
      country: 'GABON',
    },
    {
      country: 'GAMBIA',
    },
    {
      country: 'GEORGIA',
    },
    {
      country: 'GERMANY',
    },
    {
      country: 'GHANA',
    },
    {
      country: 'GIBRALTAR',
    },
    {
      country: 'GREECE',
    },
    {
      country: 'GREENLAND',
    },
    {
      country: 'GRENADA',
    },
    {
      country: 'GUADELOUPE',
    },
    {
      country: 'GUAM',
    },
    {
      country: 'GUATEMALA',
    },
    {
      country: 'GUERNSEY',
    },
    {
      country: 'GUINEA',
    },
    {
      country: 'GUINEA-BISSAU',
    },
    {
      country: 'GUYANA',
    },
    {
      country: 'HAITI',
    },
    {
      country: 'HEARD AND MCDONALD ISLANDS',
    },
    {
      country: 'HOLY SEE (VATICAN CITY STATE)',
    },
    {
      country: 'HONDURAS',
    },
    {
      country: 'HONG KONG',
    },
    {
      country: 'HUNGARY',
    },
    {
      country: 'ICELAND',
    },
    {
      country: 'INDIA',
    },
    {
      country: 'INDONESIA',
    },
    {
      country: 'IRELAND',
    },
    {
      country: 'ISLE OF MAN',
    },
    {
      country: 'ISRAEL',
    },
    {
      country: 'ITALY',
    },
    {
      country: 'JAMAICA',
    },
    {
      country: 'JAPAN',
    },
    {
      country: 'JERSEY',
    },
    {
      country: 'JORDAN',
    },
    {
      country: 'KAZAKHSTAN',
    },
    {
      country: 'KENYA',
    },
    {
      country: 'KIRIBATI',
    },
    {
      country: 'KOREA',
    },
    {
      country: 'KUWAIT',
    },
    {
      country: 'KYRGYZSTAN',
    },
    {
      country: 'LAOS',
    },
    {
      country: 'LATVIA',
    },
    {
      country: 'LEBANON',
    },
    {
      country: 'LESOTHO',
    },
    {
      country: 'LIECHTENSTEIN',
    },
    {
      country: 'LITHUANIA',
    },
    {
      country: 'LUXEMBOURG',
    },
    {
      country: 'MACAO',
    },
    {
      country: 'MADAGASCAR',
    },
    {
      country: 'MALAWI',
    },
    {
      country: 'MALAYSIA',
    },
    {
      country: 'MALDIVES',
    },
    {
      country: 'MALI',
    },
    {
      country: 'MALTA',
    },
    {
      country: 'MARSHALL ISLANDS',
    },
    {
      country: 'MARTINIQUE',
    },
    {
      country: 'MAURITANIA',
    },
    {
      country: 'MAURITIUS',
    },
    {
      country: 'MAYOTTE',
    },
    {
      country: 'MEXICO',
    },
    {
      country: 'MICRONESIA, FEDERATED STATES OF',
    },
    {
      country: 'MOLDOVA',
    },
    {
      country: 'MONACO',
    },
    {
      country: 'MONGOLIA',
    },
    {
      country: 'MONTENEGRO',
    },
    {
      country: 'MONTSERRAT',
    },
    {
      country: 'MOROCCO',
    },
    {
      country: 'MOZAMBIQUE',
    },
    {
      country: 'MYANMAR',
    },
    {
      country: 'NAMIBIA',
    },
    {
      country: 'NAURU',
    },
    {
      country: 'NEPAL',
    },
    {
      country: 'NETHERLANDS',
    },
    {
      country: 'NEW CALEDONIA',
    },
    {
      country: 'NEW ZEALAND',
    },
    {
      country: 'NICARAGUA',
    },
    {
      country: 'NIGER',
    },
    {
      country: 'NIGERIA',
    },
    {
      country: 'NIUE',
    },
    {
      country: 'NORFOLK ISLAND',
    },
    {
      country: 'NORTH KOREA',
    },
    {
      country: 'NORTH MACEDONIA',
    },
    {
      country: 'NORTHERN MARIANA ISLANDS',
    },
    {
      country: 'NORWAY',
    },
    {
      country: 'OMAN',
    },
    {
      country: 'PAKISTAN',
    },
    {
      country: 'PALAU',
    },
    {
      country: 'PALESTINE',
    },
    {
      country: 'PANAMA',
    },
    {
      country: 'PAPUA NEW GUINEA',
    },
    {
      country: 'PARAGUAY',
    },
    {
      country: 'PERU',
    },
    {
      country: 'PHILIPPINES',
    },
    {
      country: 'PITCAIRN',
    },
    {
      country: 'POLAND',
    },
    {
      country: 'PORTUGAL',
    },
    {
      country: 'PUERTO RICO',
    },
    {
      country: 'QATAR',
    },
    {
      country: 'REUNION',
    },
    {
      country: 'ROMANIA',
    },
    {
      country: 'RUSSIA',
    },
    {
      country: 'RWANDA',
    },
    {
      country: 'SAINT BARTHELEMY',
    },
    {
      country: 'SAINT HELENA',
    },
    {
      country: 'SAINT KITTS AND NEVIS',
    },
    {
      country: 'SAINT LUCIA',
    },
    {
      country: 'SAINT MARTIN',
    },
    {
      country: 'SAINT PIERRE AND MIQUELON',
    },
    {
      country: 'SAINT VINCENT AND THE GRENADINES',
    },
    {
      country: 'SAMOA',
    },
    {
      country: 'SAN MARINO',
    },
    {
      country: 'SAO TOME AND PRINCIPE',
    },
    {
      country: 'SAUDI ARABIA',
    },
    {
      country: 'SENEGAL',
    },
    {
      country: 'SERBIA',
    },
    {
      country: 'SEYCHELLES',
    },
    {
      country: 'SINGAPORE',
    },
    {
      country: 'SINT MAARTEN (DUTCH PART)',
    },
    {
      country: 'SLOVAKIA',
    },
    {
      country: 'SLOVENIA',
    },
    {
      country: 'SOLOMON ISLANDS',
    },
    {
      country: 'SOMALIA',
    },
    {
      country: 'SOUTH AFRICA',
    },
    {
      country: 'SOUTH GEORGIA AND THE SOUTH SANDWICH ISLANDS',
    },
    {
      country: 'SPAIN',
    },
    {
      country: 'SRI LANKA',
    },
    {
      country: 'SURINAME',
    },
    {
      country: 'SVALBARD AND JAN MAYEN',
    },
    {
      country: 'SWEDEN',
    },
    {
      country: 'SWITZERLAND',
    },
    {
      country: 'TAJIKISTAN',
    },
    {
      country: 'TANZANIA',
    },
    {
      country: 'THAILAND',
    },
    {
      country: 'TIMOR-LESTE',
    },
    {
      country: 'TOGO',
    },
    {
      country: 'TOKELAU',
    },
    {
      country: 'TONGA',
    },
    {
      country: 'TRINIDAD AND TOBAGO',
    },
    {
      country: 'TUNISIA',
    },
    {
      country: 'TURKIYE',
    },
    {
      country: 'TURKMENISTAN',
    },
    {
      country: 'TURKS AND CAICOS ISLANDS',
    },
    {
      country: 'TUVALU',
    },
    {
      country: 'UGANDA',
    },
    {
      country: 'UKRAINE',
    },
    {
      country: 'UNITED ARAB EMIRATES',
    },
    {
      country: 'UNITED KINGDOM',
    },
    {
      country: 'UNITED STATES',
    },
    {
      country: 'UNITED STATES MINOR OUTLYING ISLANDS',
    },
    {
      country: 'URUGUAY',
    },
    {
      country: 'UZBEKISTAN',
    },
    {
      country: 'VANUATU',
    },
    {
      country: 'VENEZUELA',
    },
    {
      country: 'VIETNAM',
    },
    {
      country: 'VIRGIN ISLANDS, BRITISH',
    },
    {
      country: 'VIRGIN ISLANDS, U.S.',
    },
    {
      country: 'WALLIS AND FUTUNA',
    },
    {
      country: 'WESTERN SAHARA',
    },
    {
      country: 'YEMEN',
    },
    {
      country: 'ZAMBIA',
    },
    {
      country: 'ZIMBABWE',
    },
  ];

  const countriesDischarge = [
    {
      country: 'AFGHANISTAN',
    },
    {
      country: 'ALAND ISLANDS',
    },
    {
      country: 'ALBANIA',
    },
    {
      country: 'ALGERIA',
    },
    {
      country: 'AMERICAN SAMOA',
    },
    {
      country: 'ANDORRA',
    },
    {
      country: 'ANGUILLA',
    },
    {
      country: 'ANTARCTICA',
    },
    {
      country: 'ANTIGUA AND BARBUDA',
    },
    {
      country: 'ARGENTINA',
    },
    {
      country: 'ARMENIA',
    },
    {
      country: 'ARUBA',
    },
    {
      country: 'AUSTRALIA',
    },
    {
      country: 'AZERBAIJAN',
    },
    {
      country: 'BAHAMAS',
    },
    {
      country: 'BAHRAIN',
    },
    {
      country: 'BANGLADESH',
    },
    {
      country: 'BARBADOS',
    },
    {
      country: 'BELARUS',
    },
    {
      country: 'BELGIUM',
    },
    {
      country: 'BELIZE',
    },
    {
      country: 'BENIN',
    },
    {
      country: 'BERMUDA',
    },
    {
      country: 'BHUTAN',
    },
    {
      country: 'BOLIVIA',
    },
    {
      country: 'BONAIRE',
    },
    {
      country: 'BOSNIA AND HERZEGOVINA',
    },
    {
      country: 'BOTSWANA',
    },
    {
      country: 'BRAZIL',
    },
    {
      country: 'BRITISH INDIAN OCEAN TERRITORY',
    },
    {
      country: 'BRUNEI',
    },
    {
      country: 'BULGARIA',
    },
    {
      country: 'BURKINA FASO',
    },
    {
      country: 'BURUNDI',
    },
    {
      country: 'CAMBODIA',
    },
    {
      country: 'CAMEROON',
    },
    {
      country: 'CANADA',
    },
    {
      country: 'CAPE VERDE',
    },
    {
      country: 'CAYMAN ISLANDS',
    },
    {
      country: 'CENTRAL AFRICAN REPUBLIC',
    },
    {
      country: 'CHAD',
    },
    {
      country: 'CHILE',
    },
    {
      country: 'CHINA',
    },
    {
      country: 'CHRISTMAS ISLAND',
    },
    {
      country: 'COCOS (KEELING) ISLANDS',
    },
    {
      country: 'COLOMBIA',
    },
    {
      country: 'COMOROS',
    },
    {
      country: 'CONGO',
    },
    {
      country: 'COOK ISLANDS',
    },
    {
      country: 'COSTA RICA',
    },
    {
      country: 'CROATIA',
    },
    {
      country: 'CROSS NATIONAL REGIONS',
    },
    {
      country: 'CURACAO',
    },
    {
      country: 'CYPRUS',
    },
    {
      country: 'CZECH REPUBLIC',
    },
    {
      country: 'DENMARK',
    },
    {
      country: 'DJIBOUTI',
    },
    {
      country: 'DOMINICA',
    },
    {
      country: 'DOMINICAN REPUBLIC',
    },
    {
      country: 'ECUADOR',
    },
    {
      country: 'EGYPT',
    },
    {
      country: 'EL SALVADOR',
    },
    {
      country: 'EQUATORIAL GUINEA',
    },
    {
      country: 'ERITREA',
    },
    {
      country: 'ESTONIA',
    },
    {
      country: 'ESWATINI',
    },
    {
      country: 'ETHIOPIA',
    },
    {
      country: 'FAROE ISLANDS',
    },
    {
      country: 'FIJI',
    },
    {
      country: 'FINLAND',
    },
    {
      country: 'FRANCE',
    },
    {
      country: 'FRENCH GUIANA',
    },
    {
      country: 'FRENCH POLYNESIA',
    },
    {
      country: 'FRENCH SOUTHERN TERRITORIES',
    },
    {
      country: 'GABON',
    },
    {
      country: 'GAMBIA',
    },
    {
      country: 'GEORGIA',
    },
    {
      country: 'GERMANY',
    },
    {
      country: 'GHANA',
    },
    {
      country: 'GIBRALTAR',
    },
    {
      country: 'GREECE',
    },
    {
      country: 'GREENLAND',
    },
    {
      country: 'GRENADA',
    },
    {
      country: 'GUADELOUPE',
    },
    {
      country: 'GUAM',
    },
    {
      country: 'GUATEMALA',
    },
    {
      country: 'GUERNSEY',
    },
    {
      country: 'GUINEA',
    },
    {
      country: 'GUINEA-BISSAU',
    },
    {
      country: 'GUYANA',
    },
    {
      country: 'HAITI',
    },
    {
      country: 'HEARD AND MCDONALD ISLANDS',
    },
    {
      country: 'HOLY SEE (VATICAN CITY STATE)',
    },
    {
      country: 'HONDURAS',
    },
    {
      country: 'HONG KONG',
    },
    {
      country: 'HUNGARY',
    },
    {
      country: 'ICELAND',
    },
    {
      country: 'INDIA',
    },
    {
      country: 'INDONESIA',
    },
    {
      country: 'IRELAND',
    },
    {
      country: 'ISLE OF MAN',
    },
    {
      country: 'ISRAEL',
    },
    {
      country: 'ITALY',
    },
    {
      country: 'JAMAICA',
    },
    {
      country: 'JAPAN',
    },
    {
      country: 'JERSEY',
    },
    {
      country: 'JORDAN',
    },
    {
      country: 'KAZAKHSTAN',
    },
    {
      country: 'KENYA',
    },
    {
      country: 'KIRIBATI',
    },
    {
      country: 'KOREA',
    },
    {
      country: 'KUWAIT',
    },
    {
      country: 'KYRGYZSTAN',
    },
    {
      country: 'LAOS',
    },
    {
      country: 'LATVIA',
    },
    {
      country: 'LEBANON',
    },
    {
      country: 'LESOTHO',
    },
    {
      country: 'LIECHTENSTEIN',
    },
    {
      country: 'LITHUANIA',
    },
    {
      country: 'LUXEMBOURG',
    },
    {
      country: 'MACAO',
    },
    {
      country: 'MADAGASCAR',
    },
    {
      country: 'MALAWI',
    },
    {
      country: 'MALAYSIA',
    },
    {
      country: 'MALDIVES',
    },
    {
      country: 'MALI',
    },
    {
      country: 'MALTA',
    },
    {
      country: 'MARSHALL ISLANDS',
    },
    {
      country: 'MARTINIQUE',
    },
    {
      country: 'MAURITANIA',
    },
    {
      country: 'MAURITIUS',
    },
    {
      country: 'MAYOTTE',
    },
    {
      country: 'MEXICO',
    },
    {
      country: 'MICRONESIA, FEDERATED STATES OF',
    },
    {
      country: 'MOLDOVA',
    },
    {
      country: 'MONACO',
    },
    {
      country: 'MONGOLIA',
    },
    {
      country: 'MONTENEGRO',
    },
    {
      country: 'MONTSERRAT',
    },
    {
      country: 'MOROCCO',
    },
    {
      country: 'MOZAMBIQUE',
    },
    {
      country: 'MYANMAR',
    },
    {
      country: 'NAMIBIA',
    },
    {
      country: 'NAURU',
    },
    {
      country: 'NEPAL',
    },
    {
      country: 'NETHERLANDS',
    },
    {
      country: 'NEW CALEDONIA',
    },
    {
      country: 'NEW ZEALAND',
    },
    {
      country: 'NICARAGUA',
    },
    {
      country: 'NIGER',
    },
    {
      country: 'NIGERIA',
    },
    {
      country: 'NIUE',
    },
    {
      country: 'NORFOLK ISLAND',
    },
    {
      country: 'NORTH KOREA',
    },
    {
      country: 'NORTH MACEDONIA',
    },
    {
      country: 'NORTHERN MARIANA ISLANDS',
    },
    {
      country: 'NORWAY',
    },
    {
      country: 'OMAN',
    },
    {
      country: 'PAKISTAN',
    },
    {
      country: 'PALAU',
    },
    {
      country: 'PALESTINE',
    },
    {
      country: 'PANAMA',
    },
    {
      country: 'PAPUA NEW GUINEA',
    },
    {
      country: 'PARAGUAY',
    },
    {
      country: 'PERU',
    },
    {
      country: 'PHILIPPINES',
    },
    {
      country: 'PITCAIRN',
    },
    {
      country: 'POLAND',
    },
    {
      country: 'PORTUGAL',
    },
    {
      country: 'PUERTO RICO',
    },
    {
      country: 'QATAR',
    },
    {
      country: 'REUNION',
    },
    {
      country: 'ROMANIA',
    },
    {
      country: 'RUSSIA',
    },
    {
      country: 'RWANDA',
    },
    {
      country: 'SAINT BARTHELEMY',
    },
    {
      country: 'SAINT HELENA',
    },
    {
      country: 'SAINT KITTS AND NEVIS',
    },
    {
      country: 'SAINT LUCIA',
    },
    {
      country: 'SAINT MARTIN',
    },
    {
      country: 'SAINT PIERRE AND MIQUELON',
    },
    {
      country: 'SAINT VINCENT AND THE GRENADINES',
    },
    {
      country: 'SAMOA',
    },
    {
      country: 'SAN MARINO',
    },
    {
      country: 'SAO TOME AND PRINCIPE',
    },
    {
      country: 'SAUDI ARABIA',
    },
    {
      country: 'SENEGAL',
    },
    {
      country: 'SERBIA',
    },
    {
      country: 'SEYCHELLES',
    },
    {
      country: 'SINGAPORE',
    },
    {
      country: 'SINT MAARTEN (DUTCH PART)',
    },
    {
      country: 'SLOVAKIA',
    },
    {
      country: 'SLOVENIA',
    },
    {
      country: 'SOLOMON ISLANDS',
    },
    {
      country: 'SOMALIA',
    },
    {
      country: 'SOUTH AFRICA',
    },
    {
      country: 'SOUTH GEORGIA AND THE SOUTH SANDWICH ISLANDS',
    },
    {
      country: 'SPAIN',
    },
    {
      country: 'SRI LANKA',
    },
    {
      country: 'SURINAME',
    },
    {
      country: 'SVALBARD AND JAN MAYEN',
    },
    {
      country: 'SWEDEN',
    },
    {
      country: 'SWITZERLAND',
    },
    {
      country: 'TAJIKISTAN',
    },
    {
      country: 'TANZANIA',
    },
    {
      country: 'THAILAND',
    },
    {
      country: 'TIMOR-LESTE',
    },
    {
      country: 'TOGO',
    },
    {
      country: 'TOKELAU',
    },
    {
      country: 'TONGA',
    },
    {
      country: 'TRINIDAD AND TOBAGO',
    },
    {
      country: 'TUNISIA',
    },
    {
      country: 'TURKIYE',
    },
    {
      country: 'TURKMENISTAN',
    },
    {
      country: 'TURKS AND CAICOS ISLANDS',
    },
    {
      country: 'TUVALU',
    },
    {
      country: 'UGANDA',
    },
    {
      country: 'UKRAINE',
    },
    {
      country: 'UNITED ARAB EMIRATES',
    },
    {
      country: 'UNITED KINGDOM',
    },
    {
      country: 'UNITED STATES',
    },
    {
      country: 'UNITED STATES MINOR OUTLYING ISLANDS',
    },
    {
      country: 'URUGUAY',
    },
    {
      country: 'UZBEKISTAN',
    },
    {
      country: 'VANUATU',
    },
    {
      country: 'VENEZUELA',
    },
    {
      country: 'VIETNAM',
    },
    {
      country: 'VIRGIN ISLANDS, BRITISH',
    },
    {
      country: 'VIRGIN ISLANDS, U.S.',
    },
    {
      country: 'WALLIS AND FUTUNA',
    },
    {
      country: 'WESTERN SAHARA',
    },
    {
      country: 'YEMEN',
    },
    {
      country: 'ZAMBIA',
    },
    {
      country: 'ZIMBABWE',
    },
  ];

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

  const addValue = (value: { id: any; [key: string]: any }) => {
    setCPData((prev) => {
      // Filter out the item with the same ID
      const updatedData = prev.filter((item) => item.id !== value.id);
      // Add the new item to the updated list
      return [...updatedData, value];
    });
  };

  const addValue1 = (value: { id: any; [key: string]: any }) => {
    setCPData1((prev) => {
      // Filter out the item with the same ID
      const updatedData = prev.filter((item) => item.id !== value.id);
      // Add the new item to the updated list
      return [...updatedData, value];
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'select',
      headerName: '',
      renderHeader: () => (
        <Checkbox
          // checked={selectedRows.length === mainData.length}
          // checked={tabName === 'COMPLETED'
          //   ? selectedRows.length === mainData.filter(row => row.status === 'COMPLETED').length
          //   : (tabName === 'OPEN')?selectedRows.length === mainData.filter(row=> row.status === 'OPEN').length
          //   :(tabName === 'FAILED')? selectedRows.length === mainData.filter(row => row.status === 'FAILED').length
          //   :selectedRows.length === mainData.length
          // }
          checked={
            tabName === 'COMPLETED'
              ? selectedRows.length ===
                  mainData.filter((row) => row.status === 'COMPLETED').length &&
                selectedRows.length !== 0
              : tabName === 'OPEN'
              ? selectedRows.length ===
                  mainData.filter((row) => row.status === 'OPEN').length &&
                selectedRows.length !== 0
              : tabName === 'FAILED'
              ? selectedRows.length ===
                  mainData.filter((row) => row.status === 'FAILED').length &&
                selectedRows.length !== 0
              : selectedRows.length === mainData.length
          }
          onChange={handleHeaderCheckboxSelection}
          style={{color:'black'}}
          // disabled={false}
          // className='unfrozen-row'
        />
      ),
      renderCell: (params: any) => (
        <Checkbox
          checked={selectedRows.includes(params.row.id)}
          onChange={() => {
            handleRowSelection(params.row.id);
          }}
          style={{color:'black'}}
          // disabled={false}
          className="unfrozen-row"
        />
      ),
      flex: 0.5,
    },
    // { field: 'sNo', headerName: 'S.NO', flex: 1 },
    {
      field: 'sNo',
      headerName: 'S.NO',
      flex: 1,
      width: 10,
    },
    { field: 'ci_number', headerName: 'CI Number', flex: 1 },
    { field: 'ans_number', headerName: 'ANS Number', flex: 1 },
    { field: 'booking_number', headerName: 'Booking Number', flex: 1 },
    // {
    //   field: 'country',
    //   headerName: 'Loading Port Country',
    //   flex: 1,
    //   renderCell: (params: any) => {
    //     // const defaultCountry = countriesLoading.find(
    //     //   (country) => country.country === params.row.country
    //     // );
    //     return params.row.frezze === 'FREZZE' ? (
    //       params.row.country
    //     ) : (
    //       <Autocomplete
    //         options={countriesLoading}
    //         getOptionLabel={(option) => option?.country || ''}
    //         // defaultValue={defaultCountry}
    //         renderInput={(params) => (
    //           <TextField
    //             {...params}
    //             label="Select Country"
    //             variant="outlined"
    //             size="small"
    //           />
    //         )}
    //         onChange={(event, value) => {
    //           // Handle the selection change
    //           console.log(value);
    //           getDropdownPortData(value);
    //         }}
    //         style={{ width: '100%', marginTop: '8px' }}
    //       />
    //     );
    //   },
    // },
    // {
    //   field: 'loading_port',
    //   headerName: 'Loading Port',
    //   flex: 1,
    //   renderCell: (params: any) =>
    //     params.row.frezze === 'FREZZE' ? (
    //       params.row.loading_port
    //     ) : (
    //       <Autocomplete
    //         options={formetedData}
    //         getOptionLabel={(option) => option?.port || ''}
    //         defaultValue={params.row.loading_port}
    //         renderInput={(params) => (
    //           <TextField
    //             {...params}
    //             label="Select Port"
    //             variant="outlined"
    //             size="small"
    //             key={params.id}
    //           />
    //         )}
    //         onChange={(event, value) => {
    //           // Handle the selection change
    //           console.log(value, params.row.id);
    //           // getDropdownPortData(value);
    //           // setCPData((prev)=> [...prev, value])
    //           const req = new DataSave();
    //           req.country = value?.country;
    //           req.port = value?.port;
    //           req.id = params.row.id;
    //           addValue(req);
    //           console.log(cpData, 'spData');
    //         }}
    //         style={{ width: '100%', marginTop: '8px' }}
    //         key={params.row.id}
    //       />
    //     ),
    // },
    // {
    //   field: 'country_discharge',
    //   headerName: 'Discharge Port Country',
    //   flex: 1,
    //   renderCell: (params: any) => {
    //     // const defaultCountry = countriesDischarge.find(
    //     //   (country) => country.country === params.row.country_discharge
    //     // );

    //     // console.log(
    //     //   params.row.country_discharge,
    //     //   'params.row.country_discharge'
    //     // );

    //     // if (defaultCountry) {
    //     //   // getDefaultData(defaultCountry);
    //     // }

    //     return params.row.frezze === 'FREZZE' ? (
    //       params.row.country_discharge
    //     ) : (
    //       <Autocomplete
    //         options={countriesDischarge}
    //         getOptionLabel={(option) => option.country}
    //         // defaultValue={defaultCountry}
    //         renderInput={(params) => (
    //           <TextField
    //             {...params}
    //             label="Select Country"
    //             variant="outlined"
    //             size="small"
    //           />
    //         )}
    //         onChange={(event, value) => {
    //           // Handle the selection change
    //           console.log(value);
    //           getDropdownPortData1(value);
    //         }}
    //         style={{ width: '100%', marginTop: '8px' }}
    //       />
    //     );
    //   },
    // },
    // {
    //   field: 'discharge_port',
    //   headerName: 'Discharge Port',
    //   flex: 1,
    //   renderCell: (params: any) => {
    //     // const defaultPort = formetedData1.find(
    //     //   (port) => port.port === params.row.discharge_port
    //     // );
    //     // console.log(params.row.discharge_port, 'params.row.discharge_port')
    //     return params.row.frezze === 'FREZZE' ? (
    //       params.row.discharge_port
    //     ) : (
    //       <Autocomplete
    //         options={formetedData1}
    //         getOptionLabel={(option) => option?.port || ''}
    //         defaultValue={params.row.discharge_port}
    //         renderInput={(params) => (
    //           <TextField
    //             {...params}
    //             label="Select Port"
    //             variant="outlined"
    //             size="small"
    //           />
    //         )}
    //         onChange={(event, value) => {
    //           // Handle the selection change
    //           console.log(value);
    //           // getDropdownPortData(value);
    //           const req = new DataSave();
    //           req.country = value?.country;
    //           req.port = value?.port;
    //           req.id = params.row.id;
    //           addValue1(req);
    //           console.log(cpData1, 'spData1');
    //         }}
    //         style={{ width: '100%', marginTop: '8px' }}
    //       />
    //     );
    //   },
    // },
    { field: 'vessel_name', headerName: 'Vessel Name', flex: 1 },
    { field: 'type_of_shipment', headerName: 'Type of Shipment', flex: 1 },
    { field: 'idr', headerName: 'IDR', flex: 1 },
    {
      field: 'country',
      headerName: 'Loading Port Country',
      flex: 1,
      renderCell: (params: any) => {
        // const defaultCountry = countriesLoading.find(
        //   (country) => country.country === params.row.country
        // );
        return params.row.frezze === 'FREZZE' ? (
          params.row.country
        ) : (
          <Autocomplete
            options={countriesLoading}
            getOptionLabel={(option) => option?.country || ''}
            // defaultValue={defaultCountry}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Country"
                variant="outlined"
                size="small"
              />
            )}
            onChange={(event, value) => {
              // Handle the selection change
              console.log(value);
              getDropdownPortData(value);
            }}
            style={{ width: '100%', marginTop: '8px' }}
          />
        );
      },
    },
    {
      field: 'loading_port',
      headerName: 'Loading Port',
      flex: 1,
      renderCell: (params: any) =>
        params.row.frezze === 'FREZZE' ? (
          params.row.loading_port
        ) : (
          <Autocomplete
            options={formetedData}
            getOptionLabel={(option) => option?.port || ''}
            defaultValue={params.row.loading_port}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Port"
                variant="outlined"
                size="small"
                key={params.id}
              />
            )}
            onChange={(event, value) => {
              // Handle the selection change
              console.log(value, params.row.id);
              // getDropdownPortData(value);
              // setCPData((prev)=> [...prev, value])
              const req = new DataSave();
              req.country = value?.country;
              req.port = value?.port;
              req.id = params.row.id;
              addValue(req);
              console.log(cpData, 'spData');
            }}
            style={{ width: '100%', marginTop: '8px' }}
            key={params.row.id}
          />
        ),
    },
    {
      field: 'country_discharge',
      headerName: 'Discharge Port Country',
      flex: 1,
      renderCell: (params: any) => {
        // const defaultCountry = countriesDischarge.find(
        //   (country) => country.country === params.row.country_discharge
        // );

        // console.log(
        //   params.row.country_discharge,
        //   'params.row.country_discharge'
        // );

        // if (defaultCountry) {
        //   // getDefaultData(defaultCountry);
        // }

        return params.row.frezze === 'FREZZE' ? (
          params.row.country_discharge
        ) : (
          <Autocomplete
            options={countriesDischarge}
            getOptionLabel={(option) => option.country}
            // defaultValue={defaultCountry}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Country"
                variant="outlined"
                size="small"
              />
            )}
            onChange={(event, value) => {
              // Handle the selection change
              console.log(value);
              getDropdownPortData1(value);
            }}
            style={{ width: '100%', marginTop: '8px' }}
          />
        );
      },
    },
    {
      field: 'discharge_port',
      headerName: 'Discharge Port',
      flex: 1,
      renderCell: (params: any) => {
        // const defaultPort = formetedData1.find(
        //   (port) => port.port === params.row.discharge_port
        // );
        // console.log(params.row.discharge_port, 'params.row.discharge_port')
        return params.row.frezze === 'FREZZE' ? (
          params.row.discharge_port
        ) : (
          <Autocomplete
            options={formetedData1}
            getOptionLabel={(option) => option?.port || ''}
            defaultValue={params.row.discharge_port}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Port"
                variant="outlined"
                size="small"
              />
            )}
            onChange={(event, value) => {
              // Handle the selection change
              console.log(value);
              // getDropdownPortData(value);
              const req = new DataSave();
              req.country = value?.country;
              req.port = value?.port;
              req.id = params.row.id;
              addValue1(req);
              console.log(cpData1, 'spData1');
            }}
            style={{ width: '100%', marginTop: '8px' }}
          />
        );
      },
    },
  ];

  const columnsAdd: GridColDef[] = [
    { field: 'remarks', headerName: 'REMARKS', flex: 1 },
    {
      field: 'action ',
      headerName: 'ACTION',
      renderCell: (params: any) => (
        <Box display="flex" justifyContent="space-between" width="100%">
          <DeleteIcon
            style={{ cursor: 'pointer', color: 'red' }}
            onClick={() => handleDelete(params.row.id)}
          />
        </Box>
      ),
    },
  ];

  const columnsAdd1: GridColDef[] = [
    // { field: 'remarks', headerName: 'REMARKS', flex: 1 },
    {
      field: 'action ',
      headerName: 'ACTION',
      renderCell: (params: any) => (
        <Box display="flex" justifyContent="space-between" width="100%">
          <DeleteIcon
            style={{ cursor: 'pointer', color: 'red' }}
            onClick={() => handleDelete1(params.row.id)}
          />
        </Box>
      ),
    },
  ];

  // const handleRowSelection = (id: number) => {
  //   setSelectedRows((prevSelectedRows) =>
  //     prevSelectedRows.includes(id)
  //       ? prevSelectedRows.filter((rowId) => rowId !== id)
  //       : [...prevSelectedRows, id]
  //   );
  // };

  const handleRowSelection = (id: number) => {
    setSelectedRows((prevSelectedRows) => {
      const newSelectedRows = prevSelectedRows.includes(id)
        ? prevSelectedRows.filter((rowId) => rowId !== id)
        : [...prevSelectedRows, id];

      if (newSelectedRows.length > 0) {
        setDisable(false);
      } else {
        setDisable(true);
      }

      return newSelectedRows;
    });
  };

  const handleHeaderCheckboxSelection = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.checked) {
      if (tabName === 'COMPLETED') {
        const visibleRows = mainData.filter(
          (row) => row.status === 'COMPLETED'
        );

        setSelectedRows(visibleRows.map((row) => row.id));
        setBoNo(visibleRows.map((row) => row.bookingNumber));
        setCoNo(visibleRows.map((row) => row.ciNumber));
      }
      if (tabName === 'OPEN') {
        const visibleRows = mainData.filter((row) => row.status === 'OPEN');
        setSelectedRows(visibleRows.map((row) => row.id));
        // setBoNo(visibleRows.map((row) => row.bookingNumber));
        // setCoNo(visibleRows.map((row) => row.ciNumber));
      }
      if (tabName === 'FAILED') {
        const visibleRows = mainData.filter((row) => row.status === 'FAILED');
        setSelectedRows(visibleRows.map((row) => row.id));
        setBoNo(visibleRows.map((row) => row.bookingNumber));
        setCoNo(visibleRows.map((row) => row.ciNumber));
      }

      // else {
      //   setSelectedRows(mainData.map((row) => row.id));
      // }
      setDisable(false);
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
      `http://172.20.50.183:4015/api/col/getSelectedData`,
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

    console.log(boArr, ciArr);

    setLoading(true);
    await axios
      // .post(`http://localhost:3020/api/gtn/runGtn`, { ids: selectedRows })
      .post(`http://172.20.50.183:4015/api/col/callGtn`, {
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
            vesselName: '',
            typeOfShipment: '',
            idr: '',
            status: StatusEnum.OPEN,
          });
        }
      })
      .catch((error) => {
        console.error('Error adding data:', error);
        message.error('Failed to add data', 2);
      });
  };

  function approveRec() {
    const req = new ApproveInputIdReq();
    req.id = selectedRows;
    service.updateInputGtnStatus(req).then((res) => {
      if (res.status) {
        getData();
        notification.success({ message: 'Status Updated' });
      } else {
        notification.error({ message: 'Error while updating' });
      }
    });
  }

  // const downloadFiles = async () => {
  //   setLoading1(true);
  //   await new Promise((resolve) => setTimeout(resolve, 2000));
  //   console.log(selectedRows, 'selectedRows');
  //   const ids = selectedRows;
  //   if (selectedRows.length !== 0) {
  //     service.getPoData(ids).then(async (item: { status: any; data: any; }) => {
  //       if (item.status) {
  //         console.log(item.data, 'kjjgbkjbkj');
  //         let i = 0;
  //         // item.data.map(async (res) => {
  //         //   console.log(res, i++, 'jhvhjvjb')
  //         //   try {
  //         //     const response = await axios.post(
  //         //       // `http://172.20.50.183:3020/api/gtn/handlePDFDownload/`,
  //         //       `http://localhost:3020/api/gtn/handlePDFDownload/`,
  //         //       { po: res.po },
  //         //       { responseType: 'blob' }
  //         //     );

  //         //     console.log(response, 'responsesss')

  //         //     const blob = new Blob([response.data], { type: 'application/pdf' });

  //         //     const downloadUrl = window.URL.createObjectURL(blob);
  //         //     const link = document.createElement('a');
  //         //     link.href = downloadUrl;
  //         //     link.download = `${res.po}INV.pdf`;
  //         //     document.body.appendChild(link);
  //         //     link.click();
  //         //     document.body.removeChild(link);
  //         //     window.URL.revokeObjectURL(downloadUrl);

  //         //     // setSelectedRows([]);
  //         //   } catch (error) {
  //         //     console.error('Error downloading file:', error);
  //         //   }

  //         //   await new Promise(resolve => setTimeout(resolve, 1000));

  //         //   try {
  //         //     const response = await axios.post(
  //         //       // `http://172.20.50.183:3020/api/gtn/handlePDFDownload1/`,
  //         //       `http://localhost:3020/api/gtn/handlePDFDownload1/`,
  //         //       { po: res.po },
  //         //       { responseType: 'blob' }
  //         //     );

  //         //     console.log(response, 'responsesss')

  //         //     const blob = new Blob([response.data], { type: 'application/pdf' });

  //         //     const downloadUrl = window.URL.createObjectURL(blob);

  //         //     const link = document.createElement('a');
  //         //     link.href = downloadUrl;
  //         //     link.download = `${res.po}PL.pdf`;

  //         //     document.body.appendChild(link);
  //         //     link.click();
  //         //     document.body.removeChild(link);
  //         //     window.URL.revokeObjectURL(downloadUrl);

  //         //     // setSelectedRows([]);
  //         //   } catch (error) {
  //         //     console.error('Error downloading file:', error);
  //         //   }
  //         // })
  //         for (const res of item.data) {
  //           try {
  //             const response = await axios.post(
  //               `http://172.20.50.183:3020/api/gtn/handlePDFDownload/`,
  //               { po: res.po },
  //               { responseType: 'blob' }
  //             );

  //             const blob = new Blob([response.data], {
  //               type: 'application/pdf',
  //             });
  //             const downloadUrl = window.URL.createObjectURL(blob);
  //             const link = document.createElement('a');
  //             link.href = downloadUrl;
  //             link.download = `${res.po}INV.pdf`;
  //             document.body.appendChild(link);
  //             link.click();
  //             document.body.removeChild(link);
  //             window.URL.revokeObjectURL(downloadUrl);
  //           } catch (error) {
  //             console.error('Error downloading file:', error);
  //           }

  //           // Delay between requests if needed
  //           await new Promise((resolve) => setTimeout(resolve, 1000));

  //           try {
  //             const response = await axios.post(
  //               `http://172.20.50.183:3020/api/gtn/handlePDFDownload1/`,
  //               { po: res.po },
  //               { responseType: 'blob' }
  //             );

  //             const blob = new Blob([response.data], {
  //               type: 'application/pdf',
  //             });
  //             const downloadUrl = window.URL.createObjectURL(blob);
  //             const link = document.createElement('a');
  //             link.href = downloadUrl;
  //             link.download = `${res.po}PL.pdf`;
  //             document.body.appendChild(link);
  //             link.click();
  //             document.body.removeChild(link);
  //             window.URL.revokeObjectURL(downloadUrl);
  //           } catch (error) {
  //             console.error('Error downloading file:', error);
  //           }
  //         }
  //       }
  //     });
  //     setDisable(false);
  //   } else {
  //     // service.getAllPoData().then((item) => {
  //     //   if (item.status) {
  //     //     item.data.map(async (res) => {
  //     //       try {
  //     //         const response = await axios.post(
  //     //           `http://172.20.50.183:3020/api/gtn/handlePDFDownload/`,
  //     //           // `http://localhost:3020/api/gtn/handlePDFDownload/`,
  //     //           { po: res.po },
  //     //           { responseType: 'blob' }
  //     //         );

  //     //         console.log(response, 'responsesss')

  //     //         const blob = new Blob([response.data], { type: 'application/pdf' });

  //     //         const downloadUrl = window.URL.createObjectURL(blob);
  //     //         const link = document.createElement('a');
  //     //         link.href = downloadUrl;
  //     //         link.download = `${res.po}INV.pdf`;
  //     //         document.body.appendChild(link);
  //     //         link.click();
  //     //         document.body.removeChild(link);
  //     //         window.URL.revokeObjectURL(downloadUrl);

  //     //         setSelectedRows([]);
  //     //       } catch (error) {
  //     //         console.error('Error downloading file:', error);
  //     //       }

  //     //       try {
  //     //         const response = await axios.post(
  //     //           `http://172.20.50.183:3020/api/gtn/handlePDFDownload1/`,
  //     //           // `http://localhost:3020/api/gtn/handlePDFDownload1/`,
  //     //           { po: res.po },
  //     //           { responseType: 'blob' }
  //     //         );

  //     //         console.log(response, 'responsesss')

  //     //         const blob = new Blob([response.data], { type: 'application/pdf' });

  //     //         const downloadUrl = window.URL.createObjectURL(blob);

  //     //         const link = document.createElement('a');
  //     //         link.href = downloadUrl;
  //     //         link.download = `${res.po}PL.pdf`;

  //     //         document.body.appendChild(link);
  //     //         link.click();
  //     //         document.body.removeChild(link);
  //     //         window.URL.revokeObjectURL(downloadUrl);

  //     //         setSelectedRows([]);
  //     //       } catch (error) {
  //     //         console.error('Error downloading file:', error);
  //     //       }
  //     //     })
  //     //   }
  //     // })
  //     setDisable(false);
  //   }

  //   setSelectedRows([]);
  //   setLoading1(false);
  // };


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
      const response = await axios.post('http://172.20.50.183:4015/api/col/downloadFileExcel', {}, {
        responseType: 'blob',
      });

      console.log(response, 'hvjkbkkk')
  
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'COLUMBIA-GTN.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
  
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const handleUploadFile = () =>{
    // service.uploadFileBot().then((res:any)=>{
      
    // })
  }
  
  

  return (
    <>
      <Card sx={{ padding: 2, boxShadow: 20, marginBottom: 2 }}>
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
          }
        />
        <Tabs
          value={value}
          onChange={handleChange}
          textColor="secondary"
          indicatorColor="secondary"
          aria-label="secondary tabs example"
        >
          {tabData.map((tab) => (
            <Tab
              key={tab.key}
              value={tab.key}
              label={<span style={{ color: tab.color }}>{tab.label}</span>}
            />
          ))}
          <Box flexGrow={1} />
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'end',
              gap: 2,
              marginTop: 2,
              marginLeft: 2,
            }}
          >
            {value !== StatusEnum.FAILED && value !== StatusEnum.OPEN && (
              <>
                <Button
                  variant="contained"
                  color="success"
                  // onClick={downloadFiles}
                  sx={{ marginTop: -1, marginBottom: 2, marginLeft: 2 }}
                  endIcon={<DownloadIcon />} // Add this line to include the download icon
                  disabled={disabled}
                >
                  {/* {loading1 ? <CircularIndeterminate /> : 'Download'} */}
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleUploadFile}
                  sx={{ marginTop: -1, marginBottom: 2, marginLeft: 2 }}
                  endIcon={<UploadFileIcon />}
                  
                >
                  Upload Files
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={DeleteData}
                  sx={{ marginTop: -1, marginBottom: 2, marginLeft: 2 }}
                  endIcon={<DeleteIcon />} // Add this line to include the download icon
                  //  disabled={disabled}
                >
                  Delete
                </Button>
              </>
            )}
            {value !== StatusEnum.COMPLETED && value !== StatusEnum.OPEN && (
              <Button
                variant="contained"
                color="secondary"
                onClick={approveRec}
                sx={{ marginTop: -1, marginBottom: 2, marginLeft: 2 }}
              >
                Approve
              </Button>
            )}
            {value !== StatusEnum.COMPLETED && value !== StatusEnum.FAILED && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'end', // Align buttons to the left
                  gap: 3,
                  marginTop: -1, // Move buttons up
                  marginBottom: 2, // Add space below the buttons
                  marginLeft: 4,
                }}
              >
                <Button
                  variant="contained"
                  color="error"
                  onClick={savePortAndCountryData}
                  sx={{ marginLeft: 2 }}
                >
                  Save
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  onClick={handleDrawerToggle}
                  sx={{ marginLeft: 2 }}
                >
                  Create
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  sx={{ marginLeft: 2 }}
                  onClick={handleRunBot}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                  Run
                  {/* {loading ? <CircularIndeterminate /> : 'Run'} */}
                  {/* <CircularIndeterminate /> */}
                </Button>
              </Box>
            )}
          </Box>
        </Tabs>
        <Box sx={{ height: 400 }}>
          <DataGrid
            // rows={mainData.filter((row) => row.status === value)}
            rows={mainData.filter((row) => row.status === value)}
            columns={
              value === 'OPEN'
                ? // || value === 'COMPLETED'
                  [...columns, ...columnsAdd1]
                : value === 'FAILED'
                ? [...columns, ...columnsAdd]
                : [...columns]
            }
            paginationModel={{ page, pageSize }}
            onPaginationModelChange={(
              newPaginationModel: GridPaginationModel
            ) => {
              setPage(newPaginationModel.page);
              setPageSize(newPaginationModel.pageSize);
            }}
            pageSizeOptions={[10, 30, 50, 70, 100]}
            getRowId={(row: any) => row.id} // Ensure unique row identifiers
            rowHeight={60}
            isRowSelectable={(params: any) => params.row.frezze !== 'FREZZE'} // Disable selection for frozen rows
            getRowClassName={(params: any) =>
              params.row.frezze === 'FREZZE' ? 'frozen-row' : ''
            }
          />
        </Box>
      </Card>

      <Drawer anchor="right" open={drawerOpen} onClose={handleDrawerToggle}>
        <Box sx={{ width: 500, p: 2, mt: 10 }}>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            Add New Line
          </Typography>
          <form>
            <TextField
              name="ciNumber"
              label="CI Number"
              value={formData.ciNumber}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
            />
            <TextField
              name="ansNumber"
              label="ANS Number"
              value={formData.ansNumber}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
            />
            <TextField
              name="bookingNumber"
              label="Booking Number"
              value={formData.bookingNumber}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
            />

            {/* Dropdown for Loading Port */}
            {/* <FormControl fullWidth margin="normal">
              <InputLabel id="loadingPort-label">Loading Port</InputLabel>
              <Select
                labelId="loadingPort-label"
                name="loadingPort"
                value={formData.loadingPort}
                // onChange={handleInputChange}
                label="Loading Port"
              >
                <MenuItem value="">
                  <em>Loading Port</em>
                </MenuItem>
                <MenuItem value="Port A">Port A</MenuItem>
                <MenuItem value="Port B">Port B</MenuItem>
                <MenuItem value="Port C">Port C</MenuItem>
              </Select>
            </FormControl> */}

            {/* Dropdown for Discharge Port */}
            {/* <FormControl fullWidth margin="normal">
              <InputLabel id="dischargePort-label">Discharge Port</InputLabel>
              <Select
                labelId="dischargePort-label"
                name="dischargePort"
                value={formData.dischargePort}
                // onChange={handleInputChange}
                label="Discharge Port"
              >
                <MenuItem value="">
                  <em>Discharge Port</em>
                </MenuItem>
                <MenuItem value="Port X">Port X</MenuItem>
                <MenuItem value="Port Y">Port Y</MenuItem>
                <MenuItem value="Port Z">Port Z</MenuItem>
              </Select>
            </FormControl> */}

            <TextField
              name="vesselName"
              label="Vessel Name"
              value={formData.vesselName}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
            />
            <TextField
              name="typeOfShipment"
              label="Type of Shipment"
              value={formData.typeOfShipment}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
            />
            <TextField
              name="idr"
              label="IDR"
              value={formData.idr}
              onChange={handleInputChange}
              fullWidth
              margin="normal"
            />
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
