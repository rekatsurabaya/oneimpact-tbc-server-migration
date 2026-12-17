import React, { Component, createRef, } from 'react';
import { withTranslation} from "react-i18next";
import Leaflet from 'leaflet';
import { Map, Marker, Popup, TileLayer} from 'react-leaflet';
import Mapmarker from './Mapmarker';
import GoogleMarker from './Googlemarker';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import Loader from "../loaders/loader";
import imgUrl from "../../assets/images/imageUrl";
import { firebaseConfig } from "../../service/firebase";
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import Services from "../../api/api";
import OffileDb from "../../config/pouchDB";

import L from 'leaflet';

class NearMap extends Component {

  constructor(props) {
    super(props);
    this.state = {
      mapRef: null,
      isLoading: true,
      position: [],
      keyMAP: 0,
      lat: 13.746890,
      lng: 100.528890,
      zoom: 2,
      markerType: [],
      checkedArr: [],
      open: false,
      distance: 10,
      radius: 1000,
      markerList:[],
      markerType:[],
      facilityog:"imon"
    };
    this.getCurrentLocation = this.getCurrentLocation.bind(this);
    // this.handleClose = this.handleClose.bind(this)
    // this.handleClickOpen = this.handleClickOpen.bind(this);
    // this.handleCheckbox = this.handleCheckbox.bind(this);
    this.resetMap = this.resetMap.bind(this);
    this.getNearMelist = this.getNearMelist.bind(this)
    this.getNearMeTypes = this.getNearMeTypes.bind(this)
  }

  mapRef = createRef()

  componentDidMount() {
    gaLogEvent("Get Access", '', '');
    gaLogScreen("Map");
    console.log("props>>",this.props)
    this.getCurrentLocation()
    if(this.props.position && this.props.position[0]){
      this.setState({
        lat: this.props.position[0],
        lng: this.props.position[1],
        position: this.props.position
      })
    }
    this.setState({
      isLoading: false,
      zoom: 16
    })
    if(this.props.togglevisible){
      this.props.togglevisible(true)
    }
    this.setmarkerChecked()
  }

  componentDidUpdate(nextProps) {
    const { markerType,position } = this.props
    if (nextProps && nextProps.markerType && nextProps.markerType.length != markerType.length) {
      this.setState({ markerType: this.props.markerType, checkedArr: this.props.markerType.map(obj => obj.type) })
    }
    if(nextProps.position != position){
      this.setState({
        lat: this.props.position[0],
        lng: this.props.position[1],
        position: this.props.position
      })
    }
  }

  setmarkerChecked() {
    if(this.props.markerType){
      this.setState({ checkedArr: this.props.markerType.map(obj => obj.type) })
    }
  }


  getCurrentLocation() {
    var that = this;
    var options = {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function (position) {
        let arr = [position.coords.latitude, position.coords.longitude]
        that.setState({ lat: position.coords.latitude, lng: position.coords.longitude, zoom: 16 })
        that.setState({ position: arr })
        that.setState({
          isLoading:false
        })
        if(that.props.togglevisible){
          that.props.togglevisible(true) 
        }
        that.getNearMeTypes()
      }, null, options)
    } else {
      that.setState({ position: [] })
    }
    // that.setState({
    //   isLoading:false
    // })
  }

  getNearMeTypes() {
    let that = this;
    if(navigator.onLine){
    var param = {
      communityId: that.props.communityuid,
      isactive: 1,
      languageId: that.props.langId,
      alltypes: false,
    };
    Services.getNearMeTypes(param,'slowinternet').then((data) => {
      try {
        if (data && data.data && data.data.data && data.data.data.length > 0) {
          // if(!getLsData("mapfilters")){
          that.setState({
            markerType: data.data.data,
            checkedArr: data.data.data.map(obj => obj.type)
          });
        // }
        // else{
        //   that.setState({
        //     markerType: data.data.data,
        //     checkedArr: getLsData("mapfilters")
        //   });
        // }
        //   if(!getLsData("mapfilters")){
        //   setLsData("mapfilters", that.state.checkedArr)
        //   }
        //   OffileDb.setData("NearmeTypes", data.data.data)
          that.getNearMelist()

        }
      } catch (err) {
        console.log("Error::", err);
      }
    });
  }
  }

  getNearMelist() {
    if(navigator.onLine){
    let Proximitydist = getLsData("Proximity") ? getLsData("Proximity") : this.state.distance;
    let finaldist = parseInt(Proximitydist)
    let finallangid = parseInt(this.props.langId)
    let finallat = (this.state.lat).toString();
    let finallng = (this.state.lng).toString();
    var param = {
      latitude: finallat,
      longitude: finallng,
      distance: finaldist,
      tags: [],
      isactive: 1,
      // languageId: finallangid,
      communityId: this.props.communityuid,
    };

    console.log("params1::", param)
    if(this.state){
    Services.searchnearme(param).then((res) => {
      try {
        if (res && res.data && res.data.data && res.data.data.length > 0) {
          this.setState({ markerList: res.data.data, originalList: res.data.data, isLoading: false, });
          // this.filterMaplist(res.data.data,getLsData("mapfilters"));
          console.log("state::",this.state)
        } else {
          this.getGoogleNearMe();
        }
      } catch (err) {
        console.log("Error::", err);
        this.getGoogleNearMe();
      }
    }).catch((err) => {
      this.getGoogleNearMe();
    });
  }
  }
}

getGoogleNearMe() {
  let GoogleProximitydist = getLsData("GoogleProximity") ? getLsData("GoogleProximity") : this.state.radius;
  let finaldist = parseInt(GoogleProximitydist)
  var param = {
    apiKey: firebaseConfig.googleMapKey,
    lat: this.state.lat,
    lng: this.state.lng,
    radius: finaldist, // radius is in metres
    pagetoken: '',
    keywords: "hospital", //googleTypes
  };
  this.setState({
    facilityog:"google"
  })
  console.log("GoogleMapApi params",param)
  Services.getGoogleNearme(param).then((data) => {
    try{
      console.log("googlepagedata",data)
      if (data && data.data && data.data.results && data.data.results.length > 0) {
        this.setState({ markerList: data.data.results, originalList: data.data.results, markerText: "google", isLoading: false, });
        //if google api returns more than 20 results, pagination is implemented to fetch next page results
        // if(data.data.next_page_token){
        //   this.setState({
        //     googlepagecount: true,
        //     pagetoken: data.data.next_page_token,
        //     isLoading: false,
        //   });
        //   setTimeout(() => {
        //     this.googleMapPageFetch();            
        //   }, 4000);
        // }
        // this.filterMaplist(data.data.results,getLsData("mapfilters"));
      }
      else{
        this.setState({ markerList: [], isLoading: false, });
      }
    }catch(err){
      console.log(err)
    }
  });
}

  openPopup(marker) {
    try{
      if (marker && marker.leafletElement) {
        window.setTimeout(() => {
          marker.leafletElement.openPopup()
        })
      }
    }catch(err){
      console.log(err)
    }
  }

  // handleClose() {
  //   this.setState({ open: false });
  // }

  // handleClickOpen() {
  //   this.setState({ open: true });
  // }

  // handleCheckbox(event, isChecked, value) {
  //   var array = [...this.state.checkedArr]; // make a separate copy of the array
  //   const { templateID } = this.props;
  //   var index = array.indexOf(value)
  //   if (!isChecked) {
  //     if (index !== -1) {
  //       array.splice(index, 1);
  //       this.setState({ markerType: array, checkedArr: array });
  //     }
  //   } else {
  //     array.push(value)
  //     this.setState({ markerType: array, checkedArr: array });
  //   }

  //   if(templateID == 1){
  //     this.props.filterMaplist(array)
  //   }
  // }

  resetMap() {
    try{
      let key = this.state.keyMAP + 1;
      this.setState({
        keyMAP: key
      })
    }catch(err){
      console.log(err)
    }
  }


  render() {
    const position = [this.state.lat, this.state.lng]
    console.log("position",this.props,this.state.markerList,this.state.checkedArr,this.state.markerType)
    const { t } = this.props;
    const corner1 = Leaflet.latLng(-90, -200)
    const corner2 = Leaflet.latLng(90, 200)
    const bounds = Leaflet.latLngBounds(corner1, corner2)
    const { templateID } = this.props;
    let bgStyles = templateID == 2 ? { background: this.props.componentbgcolor } : {};
    let colorStyles = templateID == 2 ? { color: this.props.componentbgcolor } : {};
    let markericons = new L.Icon({
      iconUrl: imgUrl.newmarker,
      iconAnchor: [5, 55],
      popupAnchor: [10, -44],
      iconSize: [25, 45],
      shadowUrl: null,
      shadowSize: [68, 95],
      shadowAnchor: [20, 92],
    })
    return (
      <div id="nearMe-map">
        {<>
          {this.state.isLoading ? (
             <Loader isLoading={this.state.isLoading} style={{'color': 'black'}}/>
            
          ) : (
          // this.state.position != null ?
            <Map
              key={this.state.keyMAP}
              center={position}
              zoom={this.state.zoom}
              ref={this.mapRef}
              dragging={window.location.hash == '#/layout' ? false : true}
              maxBoundsViscosity={1.0}
              maxBounds={bounds}
              minZoom={2}
            >
              <TileLayer
                // url={templateID == 1  ? "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"}
                url={"https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"}
                attribution=""
              />
              {this.state && this.state.position && this.state.position.length > 0 ?
                <Marker icon={markericons} position={this.state.position} ref={this.openPopup}>
                  <Popup>
                    {t('You are here')}
                  </Popup>
                </Marker>
                : ''
              }
              {this.props.markerText == 'imonitor' ?
                <Mapmarker userposition={position} markerList={this.props.markerList} markerType={this.state.checkedArr} markerTypeObj={this.props.markerType} ></Mapmarker>
                : <GoogleMarker userposition={position} markerList={this.props.markerList}></GoogleMarker>
              }
              {this.props.homeaccess ? this.state.facilityog=="imon"?
              <Mapmarker userposition={position} markerList={this.state.markerList} markerType={this.state.checkedArr} markerTypeObj={this.state.markerType} ></Mapmarker>
              : <GoogleMarker userposition={position} markerList={this.state.markerList}></GoogleMarker> :''
              }

              {/* <Control position="topleft" >
                <button className="mapreset" onClick={() => this.resetMap()}>
                  <AutorenewIcon></AutorenewIcon>
                </button>
              </Control> */}

            </Map>
              //  : '' 

              ) } 
            </>
        }

        {/* {
          templateID == 1 ? (
            <Fab color="primary" aria-label="add" className="mapfilterfloatbtn" onClick={this.handleClickOpen}>
            <FilterListIcon />
          </Fab>) : (
            <Button variant="contained" color="primary" disableElevation style={bgStyles} className="mapfilterbtn" onClick={this.handleClickOpen}> {t('Filters')}  </Button>
          )
        } */}

        {/* <Dialog open={this.state.open} onClose={this.handleClose} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description">
          <DialogTitle id="simple-dialog-title" className="mapfilterdialogtitle"> {t('Select Filter')}</DialogTitle>
          <DialogContent>
            <div className="mapfiltercheckboxlist">
              <FormControl component="fieldset">
                <FormGroup>
                  {
                    this.props.markerType.map((element, i) => {
                      return <Mapfiltercheckbox
                        element={element}
                        key={element.id}
                        label={t(element.type)}
                        checked={this.state.checkedArr.includes(element.type)}
                        category={element.type}
                        onChange={this.handleCheckbox} ></Mapfiltercheckbox>
                    })
                  }
                </FormGroup>
              </FormControl>
            </div>
          </DialogContent>
        </Dialog> */}
      </div>
       
                
    )
  }
}

export default withTranslation()(NearMap);