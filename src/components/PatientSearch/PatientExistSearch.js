import React, { useState, useEffect } from 'react'
import { connect } from "react-redux";
import SearchBar from "material-ui-search-bar";
import { useHistory } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Button from "@material-ui/core/Button";
import Services from "../../api/api";
import swal from "sweetalert";
import Grid from '@material-ui/core/Grid';
import Box from '@material-ui/core/Box';
import { Avatar } from '@material-ui/core';
import { getLsData, setLsData } from '../../service/lsencryption';

const PatientExistSearch = (props) => {
  const [t] = useTranslation();
  var history = useHistory();
  var compcolor = getLsData('componentbgcolor')
  const [patientid, setpatientid] = useState(null)
  const [patientlist,setpatientlist] = useState([])
  const [limitFrom,setlimitfrom] = useState(0)
  const [limitTo,setlimitto] = useState(19)
  const [loaddisabled,disableload]=useState(false)
  const [prevlist,setprevlist]=useState([])
  useEffect(() => {
    getUserListByHealthWorkerId()
    //getTablist()
  }, [])

  const getUserListByHealthWorkerId = (pid) => {
    console.log("entered")
    var param 
    if(pid){
      param = {
        "communityId":props.communityuid,
        "healthWorkerId":getLsData("adminobj").userId,
        "searchUserId":parseInt(pid)
      }
    }else{
      param = {
        "communityId":props.communityuid,
        "healthWorkerId":getLsData("adminobj").userId,
        "limitFrom":limitFrom,
        "limitTo":limitTo,
      }
    }
    
    Services.getUserListByHealthWorkerUserId(param).then((res)=>{
      try{
        console.log(param,res.data,patientlist)
        if(pid){
          setpatientlist(res.data.data.userList)
          disableload(true)
        }else{
          res.data.data.userList.map((p)=>{
            patientlist.push(p)
            prevlist.push(p)
          } )
        }
        
           
        setlimitfrom(limitFrom+20)
        setlimitto(limitTo+20)
        
      }
      catch(err){
        disableload(true)
        swal({
          title: t("All users retrieved"),
          icon: "warning",
          button:t("Ok"),
        })
      }
    })
  
  }

  const handleClick = (patient) => {
    // console.log('handleSearchPatientById')
    // var param={
    //   "userId":patientid
    // }
    // Services.getPatientByUserId(param).then((res) => {
    //   try{
    //   console.log(res.data.data)
    //     var id=res.data.data.id
        setLsData('patientobj', patient);
        swal({
          title: t("Great! You have successfully logged-in with your unique ID"),
          text: t("Your ID")+":" +patient.id,
          button: t("Ok"),
        }).then((val)=>{
          console.log("survey",getLsData('surveyentered'))
          getLsData('surveyentered')==true?history.push('/layout/patientsurveymenuscreen'):history.push('/layout/patientmenuscreen')
        });
    //   }  catch (err) {
    //     swal({
    //       title: t("User not found"),
    //       icon: "warning",
    //       button:t("Ok"),
    //     })
    //   }
    // }); 
  }

  const handleOnSearch = (val) => {
    // console.log('handleOnSearch', val)
    setpatientid(val)
  }
  const cancelSearch = () => {
    // console.log('cancelSearch')
    // setlimitfrom(0)
    // setlimitto(19)
    disableload(false)
    setpatientlist(prevlist)
  }


  return (
    <>
      <div className="searchuserDiv">
      <h4>{t('Kindly type your unique user id')}</h4>
        <Box sx={{ flexGrow: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={8}>
              <SearchBar
                placeholder={t('Search user id')}
                className="getaccess-searchbar patient-search"
                onChange={handleOnSearch}
                onCancelSearch={cancelSearch}
              />
        
            </Grid>
            <Grid item xs={3}>
              <div style={{ textAlign: "center" }}>
                <Button
                  type="button"
                  variant="contained"
                  style={{ background: compcolor }}
                  color="primary"
                  //onClick={() => handleSearchPatientById()}
                  onClick={()=>getUserListByHealthWorkerId(patientid)}
                >
                  {t('Search')}
                </Button>
              </div>
              </Grid>
            </Grid>
          </Box>
        <br></br>
        {/* <Grid container className='patientusergrid'> */}
        {
          patientlist.map((patient)=>
          
          // <div className='patientusergrid'>
          <Grid
          container
          spacing={3}
          // style={{height:"60px"}}
          className="gridcontainer chatuserlistdiv borderbottomgrey"
          onClick={() => handleClick(patient)}
        >
          <Grid item xs={2} className="zero">
            <p className="zero  text-center forumicon" ><Avatar src="/static/images/avatar/1.jpg"/></p>
          </Grid>
          <Grid item xs={7} className="zero" style={{display:"flex"}}>
            <p className="zero  chatusername" >{t(patient.id)} : </p>
            <p className=" chatlastactive">{patient.profile.firstName?patient.profile.firstName:t("Anonymous")}</p>
          </Grid>
          {/* <Grid item xs={3} className="zero">
            <p className="text-center unreadmsgicon">
              <Badge badgeContent={state.countOfMsgs} color="primary">
                <ChatIcon />
              </Badge>
            </p>
            <p className="zero color-yellow chatdistance text-center">
              DateTime
            </p>
          </Grid> */}
        </Grid>
        // </div>
          )
        }
        {/* </Grid> */}
        <div className="text-center">
          <Button
            type="button"
            variant="contained"
            disabled={loaddisabled}
            style={{ background: compcolor,top:"10px" }}
            color="primary"
            //onClick={() => history.push('/layout/patientregistration')}
            onClick={()=>getUserListByHealthWorkerId()}
          >
            {t('Load more')}
          </Button>
          </div>
      </div>
    </>
  )
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    activeTabObj: storeState.activeTabObj,
    componentbgcolor: storeState.componentbgcolor
  };
};

export default connect(mapStateToProps, {})(PatientExistSearch);