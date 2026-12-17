import React from "react";
import imgUrl from "../../assets/images/imageUrl";
import { Grid } from "@material-ui/core";
import "bootstrap/dist/css/bootstrap.css";
import "react-bootstrap-table-next/dist/react-bootstrap-table2.min.css";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import filterFactory, { textFilter } from 'react-bootstrap-table2-filter';
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { Link } from "react-router-dom";

let facilityData = require('../../assets/facilityList.json')
console.log("facilityData",facilityData);

const products = facilityData

  const columns = [
    {
      dataField: "id",
      text: "id",
      sort: true
    },
    {
      dataField: "facilityname",
      text: "Facility Name",
      filter: textFilter({
        style: { position: "absolute", width: 'fit-content', right: '120px', top:'295px' },
      }),
      sort: true
    },
    {
      dataField: "code",
      text: "code",
      sort: true
    },
    {
        dataField: "description",
        text: "description",
        sort: true
    },
    {
        dataField: "email",
        text: "email",
        sort: true
    },
    {
        dataField: "phone",
        text: "phone",
        sort: true
    },
    {
        dataField: "latitude",
        text: "latitude",
        sort: true
    },
    {
        dataField: "longitude",
        text: "longitude",
        sort: true
    },
    {
        dataField: "country",
        text: "country",
        sort: true
    },
    {
        dataField: "state",
        text: "state",
        sort: true
    },
    {
        dataField: "district",
        text: "district",
        sort: true
    },
    {
        dataField: "city",
        text: "city",
        sort: true
    },
    {
        dataField: "address",
        text: "address",
        sort: true
    },
    {
        dataField: "type",
        text: "type",
        sort: true
    },
    {
        dataField: "tags",
        text: "tags",
        sort: true
    },
    {
        dataField: "region",
        text: "Region",
        sort: true
    },

  ];

const LaporDaftar = (props) => {

    const goToOnboarding = () => {
        props.history.push('/Onboarding')
      }

  return (
    <div>
      <div class="container">
        <div class="col-lg-10 mx-auto p-4">
          <div class="row d-flex align-items-center justify-content-center headerlogorowdiv">
              <div class="d-inline w-fitcontent">
                  <img src={imgUrl.logo1} class="img-fluid"/>
                  <img src={imgUrl.logo2} class="img-fluid"/>
                  <img src={imgUrl.logo3} class="img-fluid"/>
              </div>
          </div>
        </div>

        <Grid container spacing={2} className="mx-auto p-5 pt-4">
            <Grid item xs={12}>
              <p class="text-center mb-0 apptitle">DAFTAR RS LAYANAN TBC RO</p>
            </Grid>
        </Grid>

        <div className="resetfilter">
            Clear Filter
        </div>

        <Grid container spacing={2} className="mx-auto p-5 pt-4">
            <Grid item xs={12} className="facilitytable">
                <BootstrapTable
                    bootstrap4
                    keyField="id"
                    data={facilityData}
                    columns={columns}
                    pagination={paginationFactory({ sizePerPage: 5 })}
                    filter={ filterFactory() }
                />
            </Grid>
        </Grid>

        <Grid container spacing={2} className="mx-auto p-5 pt-4 mt-3 pt-3">
            <Grid item xs={12} className="hotlinelink">
              <Link onClick={() => goToOnboarding()}>
                <p class="text-center" className="homelinkredbtn hotlinebtn">
                  <ExitToAppIcon></ExitToAppIcon>
                  <span>Kembali ke Beranda</span>
                </p>
              </Link>
            </Grid>
        </Grid>

        <Grid container spacing={2}>
            <Grid item xs={12} className="row d-flex justify-content-center mb-3">
              <p class="footertext">ⓒ 2022 POP TB Indonesia. All Rights Reserved</p>
            </Grid>
        </Grid>

      </div>
    </div>
  )
}

export default LaporDaftar;