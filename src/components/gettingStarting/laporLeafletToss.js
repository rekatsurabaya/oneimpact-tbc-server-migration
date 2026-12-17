import React from "react";
import imgUrl from "../../assets/images/imageUrl";
import { Grid } from "@material-ui/core";
import FileCopyIcon from '@material-ui/icons/FileCopy';
import StorageIcon from '@material-ui/icons/Storage';
import docUrl from "../../assets/doc/docUrl";
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { Link } from "react-router-dom";

const LaporLeafletToss = (props) => {

  const goToBuku = () => {
    props.history.push('/LaporBuku')
  }

  const goToLaporInformation = () => {
    props.history.push('/LaporInformation')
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
            <Grid item xs={12} >
              <p class="text-center mb-0 apptitle">LEAFLET TOSS TBC PR PB-STPI</p>
            </Grid>
        </Grid>
        <Grid container spacing={2} className="leaflettosspage">
            <Grid item xs={11} className="mx-auto pt-5 p-5 bg-white">
              <Grid container spacing={2} className="pdfdiv">
              
                <Grid item xs={8} className="pdfobject-container">
                  <object data={docUrl.panduanPdf2} height="100%" width="100%"></object>
                </Grid>
                <Grid item xs={4} className="pdfdetail">
                  <p class="pdftitle">Unduh Dokumen</p>
                  <Grid container spacing={2} className="pdfdetailholdermain">
                    <Grid item xs={2}>
                      <img src={imgUrl.leaflettosspdfimg} class="img-fluid"/>
                    </Grid>
                    <Grid item xs={5}>
                      <p class="pdfname">Leaflet TOSS TBC</p>
                      <p class="pdfinfo">
                          <FileCopyIcon className="pdfinfo"></FileCopyIcon> 1 file(s)
                      </p>
                      <p class="pdfinfo">
                          <StorageIcon className="pdfinfo"></StorageIcon> 984 KB
                      </p>
                    </Grid>
                    <Grid item xs={5} className="pdfdownloadbtn">
                      <p class="mb-0">
                        <a href={docUrl.panduanPdf2} download={docUrl.panduanPdf2} class="pdfbtnblue">Download</a>
                      </p>
                    </Grid>
                  </Grid>
                  <p class="pdftitle">INFORMASI LAINNYA</p>
                  <Grid container spacing={12} className="pdfdetailholdergrey">
                    <Grid item xs={12}>
                    <p class="pdfredirectblue mb-0">Buku Saku Pasien TB Resistan Obat</p>
                      <Link onClick={() => goToBuku()}>
                        <p class="mb-0">
                          {/* <a href="buku.html" class="pdfredirectredbtn"> */}
                              Selengkapnya
                          {/* </a> */}
                        </p>
                      </Link>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
              <Grid container spacing={2} >
                <Grid item xs={12} className="text-center mt-5 mb-3 pt-3">
                  <Link className="homelinkredbtn semuainformasi" onClick={() => goToLaporInformation()}>
                   <ExitToAppIcon></ExitToAppIcon><span>Semua Informasi</span>
                  </Link>
                </Grid>
              </Grid>
            </Grid> 
        </Grid>
        <Grid container spacing={2}>
            <Grid item xs={12} className="mt-5 mb-3">
             <p class="footertext">ⓒ 2022 POP TB Indonesia. All Rights Reserved</p>
            </Grid>
        </Grid>
        
      </div>
    </div>
  )
}

export default LaporLeafletToss;