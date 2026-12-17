import React from "react";
import swal from "sweetalert";
import { withTranslation } from "react-i18next";
import Popper from "@material-ui/core/Popper";
import {withStyles } from "@material-ui/core/styles";
import MenuItem from "@material-ui/core/MenuItem";
import Autocomplete from "@material-ui/lab/Autocomplete";
import FormControl from "@material-ui/core/FormControl";
import FormGroup from "@material-ui/core/FormGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import TextField from "@material-ui/core/TextField";
import ApiServices from "../../api/api";
import Grid from "@material-ui/core/Grid";
import Select from "@material-ui/core/Select";
import Card from "@material-ui/core/Card";
import LockOpenIcon from "@material-ui/icons/LockOpen";
import CardContent from "@material-ui/core/CardContent";
import LocalHospitalIcon from "@material-ui/icons/LocalHospital";
import { connect } from "react-redux";
import CheckboxQues from "./checkbox";
import RadioElements from "./radioElements";
// import Attachmentpopup from "./attachmentpopup.js";
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

const useStyles = (theme) => ({
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120,
    width: "-webkit-fill-available",
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
    backgroundColor: "rgba(0, 0, 0, .02)",
  },
});

let dependantquestionArr = {};

class Questionnaire extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      questionlist: [],
      dependantquestionlist: [],
      isLoading: false,
      showSlider: true,
      selecval: "",
      temp: false,
      regionvalue: null,
      getHospitalname: [],
      getRegionName: [],
      hospitalId: 0,
      hospitalname: "",
      value: "",
      hospitaladdress: "",
      animCssClasses: "animate__animated animate__zoomIn animate__faster",
    };
    this.handleChangeCheckbox = this.handleChangeCheckbox.bind(this);
    this.handleChangeRadio = this.handleChangeRadio.bind(this);
    this.handleselectChange = this.handleselectChange.bind(this);
    this.handleautocompleteselectChange =
      this.handleautocompleteselectChange.bind(this);
    this.handlechange = this.handlechange.bind(this);
    this.handleRegionchange = this.handleRegionchange.bind(this);
    this.getNearmeType = this.getNearmeType.bind(this);
    this.getFacilityType = this.getFacilityType.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
    this.getFacilityList = this.getFacilityList.bind(this);
    this.getRegionList = this.getRegionList.bind(this);
    this.newRegionchange = this.newRegionchange.bind(this);
    this.newHospitalchange = this.newHospitalchange.bind(this);
  }

  componentDidMount() {
    console.log("props::", this.props);
    var id = this.props.question.id;
    dependantquestionArr[id] = [];
    if(this && this.props.question && this.props.question.dependentQuestionsList && this.props.question.dependentQuestionsList.filter(o => o.type== "nearme" || o.type == "facility").length !=0){
      console.log("entered")
      this.getFacilityList();
      this.getRegionList();
    }
    var self = this;
  }

  static getDerivedStateFromProps(nextProps) {
    // console.log(
    //   "getDerivedStateFromProps>>",
    //   JSON.stringify(nextProps.animCssClasses)
    // );
    return {
      animCssClasses: nextProps.animCssClasses,
      showSlider: nextProps.showSlider,
    };
  }

  callsameCompomnet = () => {
    const { classes } = this.props;
    const { t } = this.props;
    var compcolor = getLsData('componentbgcolor');
    if (this.state && this.state.dependantquestionlist && this.state.dependantquestionlist.length > 0) {
      return this.state.dependantquestionlist.map((Obj, index) => {
        return (
          <Questionnaire
            key={index}
            question={Obj}
            classes={classes}
            communityuid={this.props.communityuid}
            componentbgcolor={compcolor}
            dependnearmeFacilityDet={this.newRegionchange}
            dependnearmeDet={this.newHospitalchange} 
            nearmeflag={
              Obj.type == "nearme" || Obj.type == "facility" ? true : false
            }
            updatebottomsheet={this.updatebottomsheet}
            regionarr={this.state.getRegionName}
            updateUrl={this.updateUrl}
            dependflag={true}
            hospitalarr={this.state.getHospitalname}
            t={t}
          />
        );
      });
    }
    //return null;
  };

  //to get regions list data
  getRegionList(){
    var self= this
    var param = {
      communityId: self.props.communityuid,       
    };
    console.log('regionlistparams>>', param)
    if(navigator.onLine){
      ApiServices.getRegionListForNearmeByCommunityId(param).then((res) => {
        try{
          console.log("getRegionListForNearmeByCommunityId",res)
          if (res.data && res.data != 'null' && res.data.status == 200) {
            this.setState({
              getRegionName: res.data.data
            })
          }
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'Questionnaire',
            method: 'getRegionList',
            error: err
          }
          logError(errorObj);
        }
      });
    }
}

    //to get facility list data
    getFacilityList(){
      let self = this;
      let arr =[];
      var commid = self.props.communityuid;
      // if (navigator.geolocation) {
      //   navigator.geolocation.getCurrentPosition(
      //     function (position) {
            // console.log('position:', position);
            // arr = [position.coords.latitude, position.coords.longitude];
            // console.log("arr::",arr);
            var param = {
              communityId: commid,
              region: self.state.regionvalue,          
            };
            console.log('nearmesearchparams::', param)
            if(navigator.onLine){
              ApiServices.getNearmeByCommunityId(param).then((res) => {
                try{
                  console.log("getNearmeByCommunityId",res)
                  if (res.data && res.data != 'null' && res.data.status == 200) {
                    self.setState({
                      getHospitalname: res.data.data
                    })
                    console.log("state>>>",self.state)
                  }
                }catch(err){
                  console.log("err::", err);
                  var errorObj = {
                    component: 'Questionnaire',
                    method: 'getFacilityList',
                    error: err
                  }
                  logError(errorObj);
                }
              });
            }
        //   })
        // }
    }

  updateUrl(url, type) {
    this.props.updateUrl(url, type);
  }

  renderQuestion() {
    const { classes } = this.props;
    var element = this.props.question;
    const { templateID } = this.props;
    var compcolor  =  getLsData('componentbgcolor')
    let bgStyles = templateID == 2 ? { background: compcolor } : {};
    let colorStyles = templateID == 2 ? { color: compcolor } : {};
    var quslist = [];

    return (
      <>
        {templateID == 1 ? (
          <Card className="infocard">
            <CardContent className="pt-0px pb-0px">
              <Grid
                container
                spacing={3}
                className="gridcontainer border-bottom-grey"
              >
                <Grid
                  item
                  xs={2}
                  className="text-center hospitaliconholder color-purple"
                >
                  <LocalHospitalIcon />
                </Grid>
                <Grid item xs={10} className="text-left">
                  <p className="hospitalinfo">
                    {element.question}
                    {element.isMandatory && <sup className="text-red">*</sup>}
                  </p>
                </Grid>
              </Grid>
              <Grid container spacing={3} className="gridcontainer">
                <Grid
                  item
                  xs={12}
                  className="text-left reportdetailedtextholder"
                >
                  <div className="reportformservice">
                    <FormControl
                      component="fieldset"
                      className={classes.formControl}
                    >
                      <FormGroup>{this.getQuestionType(element)}</FormGroup>
                    </FormControl>
                    {this.callsameCompomnet()}
                  </div>
                </Grid>
              </Grid>
              {/* <Grid container spacing={3} className="gridcontainer border-top-grey">
                  <Grid item xs={12} className="text-left color-purple">
                    <EvidenceCapture updateUrl={this.updateUrl}></EvidenceCapture>
                  </Grid>
                </Grid> */}
            </CardContent>
          </Card>
        ) : (
          <>
             <Card className="infocard">
            <CardContent className="pt-0px pb-0px">
              <Grid
                container
                spacing={3}
                className="gridcontainer border-bottom-grey"
              >
                <Grid
                  item
                  xs={2}
                  className="text-center hospitaliconholder color-purple"
                >
                  <LocalHospitalIcon />
                </Grid>
                <Grid item xs={10} className="text-left">
                  <p className="hospitalinfo">
                    {element.question}
                    {element.isMandatory && <sup className="text-red">*</sup>}
                  </p>
                </Grid>
              </Grid>
              <Grid container spacing={3} className="gridcontainer">
                <Grid
                  item
                  xs={12}
                  className="text-left reportdetailedtextholder"
                >
                  <div className="reportformservice">
                    <FormControl
                      component="fieldset"
                      className={classes.formControl}
                    >
                      <FormGroup>{this.getQuestionType(element)}</FormGroup>
                    </FormControl>
                    {this.callsameCompomnet()}
                  </div>
                </Grid>
              </Grid>
              {/* <Grid container spacing={3} className="gridcontainer border-top-grey">
                  <Grid item xs={12} className="text-left color-purple">
                    <EvidenceCapture updateUrl={this.updateUrl}></EvidenceCapture>
                  </Grid>
                </Grid> */}
            </CardContent>
          </Card>
          </>
        )}
      </>
    );
  }

  getQuestionType(element) {
    var type = element.type ? element.type.toLowerCase() : "";
    switch (type) {
      case "text":
        return this.getTextType(element);
      case "date":
        return this.getDateType(element);
      case "radio":
        return this.getRadioType(element);
      case "dropdown":
        return this.getDropDownType(element);
      case "checkbox":
        return this.getCheckboxType(element);
      case "number":
        return this.getNumberType(element);
      case "nearme":
        return this.getNearmeType(element);
      case "facility":
        return this.getFacilityType(element);
      default:
        return this.getTextType(element);
    }
  }

  handleChangeCheckbox(values, isInputChecked) {
    console.log(values, isInputChecked);
    var id = this.props.question.id;
    if (isInputChecked) {
      dependantquestionArr[id].push(values);
    } else {
      dependantquestionArr[id] = dependantquestionArr[id].filter(
        (c) => c !== values
      );
    }
    console.log("arrayvalues::", values);
    if (
      this.props &&
      this.props.question &&
      this.props.question.dependentQuestionsList &&
      this.props.question.dependentQuestionsList.length > 0
    ) {
      var dependList = this.props.question.dependentQuestionsList.filter((o) =>
        o.selectedOption.some((r) => dependantquestionArr[id].includes(r))
      );
      this.setState({ dependantquestionlist: dependList });
    }
  }

  handleChangeRadio(values) {
    //console.log(values)
    //console.log(this.props.question.dependentQuestionsList)
    if (
      this.props &&
      this.props.question &&
      this.props.question.dependentQuestionsList &&
      this.props.question.dependentQuestionsList.length > 0
    ) {
      var dependList = this.props.question.dependentQuestionsList.filter((o) =>
        o.selectedOption.includes(values)
      );
      this.setState({ dependantquestionlist: dependList });
    }
  }

  handleselectChange(event, trydet) {
    var values = event.target.value;
    var keyval = trydet.props.trydet;
    console.log("values::", keyval);
    this.setState({ selecval: event.target.value });
    if (
      this.props && 
      this.props.question &&
      this.props.question.dependentQuestionsList &&
      this.props.question.dependentQuestionsList.length > 0
    ) {
      var dependList = this.props.question.dependentQuestionsList.filter((o) =>
        o.selectedOption.includes(keyval)
      );
      this.setState({ dependantquestionlist: dependList });
    }
  }

  handleautocompleteselectChange(newValue) {
    var values = newValue;
    console.log("event::", newValue);
    this.setState({ selecval: newValue });
    if (
      this.props &&
      this.props.question &&
      this.props.question.dependentQuestionsList &&
      this.props.question.dependentQuestionsList.length > 0
    ) {
      var dependList = this.props.question.dependentQuestionsList.filter((o) =>
        o.selectedOption.includes(values)
      );
      this.setState({ dependantquestionlist: dependList });
    }
  }

  getTextType(element) {
    let name = element.question.toLowerCase();
    let maxLength =
      name == "age" ? 3 : name == "phone number(optional)" ? 10 : 1000;
    let type =
      name == "age"
        ? "number"
        : name == "phone number(optional)"
        ? "number"
        : "text";
    return (
      <FormControlLabel
        className="getinvolvedtextboxholder"
        name={element.id}
        control={
          <TextField
            type={type}
            className="textfieldwrap"
            multiline
            // rows={2}
            maxRows={Infinity}
            name={element.id}
            onInput={(e) => {
              e.target.value =
                type == "number"
                  ? Math.max(0, parseInt(e.target.value))
                      .toString()
                      .slice(0, maxLength)
                  : e.target.value;
            }}
          />
        }
      />
    );
  }

  getNumberType(element) {
    let name = element.question.toLowerCase();
    let maxLength =
      name == "age" ? 3 : name == "phone number(optional)" ? 10 : 1000;
    return (
      <FormControlLabel
        className="getinvolvedtextboxholder"
        name={element.id}
        control={
          <TextField
            type="number"
            inputProps={{
              pattern: "[0-9]*",
            }}
            name={element.id}
            onInput={(e) => {
              e.target.value = Math.max(0, parseInt(e.target.value))
                .toString()
                .slice(0, maxLength);
            }}
          />
        }
      />
    );
  }

  getDateType(element) {
    return (
      <FormControlLabel
        className="getinvolvedtextboxholder"
        name={element.id}
        control={<TextField type="date" name={element.id} />}
      />
    );
  }

  getDropDownType(element) {
    try {
      let options = Object.keys(element.optionMap);
      const { t } = this.props;
      return (
        <FormControl fullWidth>
          {/* <InputLabel id="demo-simple-select-label">
           {t("Please select an option")}
      </InputLabel> */}
          <Select
            labelId="demo-simple-select-label"
            id="demo-simple-select"
            value={this.state.selecval}
            onChange={this.handleselectChange}
            name={element.id}
            displayEmpty
            label={t("Please select an option")}
          >
            <MenuItem value="" className="Regdropdown" trydet="">
              <em style={{ fontStyle: "normal" }}>
                {t("Please select an option")}
              </em>
            </MenuItem>
            {options.map((o, i) => {
              return (
                <MenuItem value={o} className="Regdropdown" trydet={o}>
                  {element.optionMap[o]}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
      );
    } catch (err) {
      console.log(err);
      var errorObj = {
        component: 'Questionnaire',
        method: 'getDropDownType',
        error: err
      }
      logError(errorObj);
    }
  }

  // getDropDownType(element) {
  //   console.log("getDropDownType::", element)
  //   let options = Object.keys(element.optionMap);
  //   const {t} = this.props;
  //   return (
  //     <FormControl fullWidth>
  //     <Autocomplete
  //       labelId="demo-simple-select-label"
  //       id="demo-simple-select"
  //       value={this.state.selecval}
  //       onChange={(event, newValue) => {
  //         this.handleautocompleteselectChange(newValue);
  //       }}
  //       name={element.id}
  //       options = {options}
  //       displayEmpty
  //       getOptionLabel={(option) => option}
  //       renderInput={(params) =>
  //       <TextField
  //         {...params}
  //         label= {t("Please select an option")}
  //         name = {element.id}
  //         value = {this.state.selecval}
  //         // onClick={() => this.updatebottomsheet()}
  //         >
  //       </TextField>
  //       }
  //     >
  //       </Autocomplete>
  //     </FormControl>

  //   )
  // }

//getnearmetype handlechange
handlechange(value){
  var values = value
  this.setState({ selecval: value })
  if (this.props &&  this.props.question && this.props.question.dependentQuestionsList && this.props.question.dependentQuestionsList.length > 0) {
    var dependList = this.props.question.dependentQuestionsList.filter(o => o.selectedOption.includes(values))
    this.setState({ dependantquestionlist: dependList })
  }
  console.log("Hospitaldet",value) 
  if(value){
  setLsData("hospitalname", value.name ? value.name : "");
  setLsData("hospitalid", value.id ? value.id : 0);
  setLsData("hospitaladdress", value.address ? value.address : "");
  }
  if(this.props.dependflag== false && this.props.nearmeflag == false){
    console.log("form")
    this.props.updatebottomsheet(true);
    this.props.nearmeDet(value);
  }
  if(this.props.dependflag && this.props.nearmeflag ){
    console.log("depend")
    this.props.dependnearmeDet(value)
  }
}

newRegionchange(value){
  this.setState({
    regionvalue: value
  },()=>{
    this.getFacilityList()
  }
  )
  
}

newHospitalchange(value){
  console.log("Hospitaldet",value) 
  if(value){
  setLsData("hospitalname", value.name ? value.name : "");
  setLsData("hospitalid", value.id ? value.id : 0);
  setLsData("hospitaladdress", value.address ? value.address : "");
  }
}

   //getfacilitytype handlechange
   handleRegionchange(event,value){
    console.log("HospitalCoordinates",value) 
    this.setState({
      regionvalue: value
    })
    var values = value
    
    this.setState({ selecval: value })
    if (this.props &&  this.props.question && this.props.question.dependentQuestionsList && this.props.question.dependentQuestionsList.length > 0) {
      var dependList = this.props.question.dependentQuestionsList.filter(o => o.selectedOption.includes(values))
      this.setState({ dependantquestionlist: dependList })
    }
    if(this.props.dependflag== false && this.props.nearmeflag == false){
      console.log("form")
      this.props.updatebottomsheet(true);
      this.props.nearmeFacilityDet(value); 
    }
    if(this.props.dependflag && this.props.nearmeflag ){
      console.log("depend")
      this.props.dependnearmeFacilityDet(value)
    }
  }

  updatebottomsheet() {
    if(navigator.onLine){
      console.log("opem");
      this.props.updatebottomsheet(false);
    }else{
      swal({
        title: "Cannot Submit in offline mode",
        icon: "error",
        button: "ok",
      }).then(() => {});
    }
  }

//to display facility details
getNearmeType(element) {
  const PopperMy = function (props) {
    return (
      <Popper {...props} style={styles.popper} placement="bottom-start" />
    );
  };
  const styles = (theme) => ({
    popper: {
      width: "fit-content",
    },
  });
  let hospitaldetails = [];
  if(this.props.hospitalarr){
  hospitaldetails = this.props.hospitalarr;
  }
  console.log("hosnamee::",hospitaldetails)
  let hospitalname = hospitaldetails.name;
  const {t} = this.props;
  return(
  <div class = "textboxholder .MuiFormControl-root" >
    <FormControl>       
      <Autocomplete
        labelId="demo-simple-select-label"
        id="demo-simple-select"
        options={this.props.hospitalarr}
        PopperComponent={PopperMy}
        value = {hospitalname}  
        name = {element.id}
        onChange={(event, value) => {
          this.handlechange(value);
        }}  
        getOptionLabel={(option) => option.name}
        renderInput={(params) => <TextField 
        {...params} 
        placeholder= {t("Please select an option")}  
        value = {hospitalname}  
        name = {element.id}
        onClick={() => this.updatebottomsheet()} 
        >
        </TextField>       
        } 
      />   
    </FormControl>  
  </div>
  )
}

//to display regions list
getFacilityType(element) {
  const PopperMy = function (props) {
    return (
      <Popper {...props} style={styles.popper} placement="bottom-start" />
    );
  };
  const styles = (theme) => ({
    popper: {
      width: "fit-content",
    },
  });
  let regioname = [];
  if(this.props.regionarr){
  regioname = this.props.regionarr;
  }
  console.log("regionnamee::",regioname)
  const {t} = this.props;
  return(
  <div class = "textboxholder .MuiFormControl-root" >
    <FormControl>       
      <Autocomplete
        labelId="demo-simple-select-label"
        id="demo-simple-select"
        options={this.props.regionarr}
        PopperComponent={PopperMy}
        name = {element.id}
        value = {regioname.name}  
        onChange = {this.handleRegionchange}
        getOptionLabel={(option) => option}
        renderInput={(params) => <TextField 
        {...params} 
        placeholder= {t("Please select an option")}  
        name = {element.id}
        value = {regioname.name}  
        onClick={() => this.updatebottomsheet()} 
        >
        </TextField>       
        } 
      />   
    </FormControl>  
  </div>
  )
}

  getRadioType(element) {
    let values =
      element.response != undefined ? element["response"]["value"][0] : "";
    let name = element.id;
    return (
      <RadioElements
        type={"parent"}
        values={values}
        name={name}
        element={element}
        handleChangeRadio={this.handleChangeRadio}
      ></RadioElements>
    );
    // var radiobuttons = [];
    // let options = Object.keys(element.optionMap);
    // options.map((o, i) => {
    //   radiobuttons.push(
    //     <FormControlLabel
    //       key={i}
    //       id={i}
    //       name={"radio-" + element.id}
    //       value={o}
    //       control={<Radio name={"radio-" + element.id} />}
    //       label={element.optionMap[o]}
    //       onChange={(e) => this.handleRadioSelect(e, element)}
    //     />
    //   );
    // });

    // return <RadioGroup name={element.name}>{radiobuttons}</RadioGroup>;
  }

  getCheckboxType(element) {
    var checkbuttons = [];
    let keys = Object.keys(element.optionMap);
    keys.map((o, i) => {
      let checked =
        element.response && element.response.value.includes(o) ? true : false;
      checkbuttons.push(
        <CheckboxQues
          key={i}
          value={o}
          checkedFalg={checked}
          name={element.id}
          label={element.optionMap[o]}
          element={element}
          handleChangeCheckbox={this.handleChangeCheckbox}
        ></CheckboxQues>
      );
    });
    return <FormGroup>{checkbuttons}</FormGroup>;
  }

  render() {
    const { classes } = this.props;
    const { t } = this.props;
    if (this.props.question) {
      return <>{this.renderQuestion()}</>;
    }
    return null;
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID:  getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
  };
};

let newQuestionnaire = withStyles(useStyles)(withTranslation()(Questionnaire));
export default connect(mapStateToProps, {})(newQuestionnaire);
